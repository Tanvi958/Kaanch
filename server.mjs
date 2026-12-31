import { createServer } from "node:http";
import { stat } from "node:fs/promises";
import { createReadStream } from "node:fs";
import { extname } from "node:path";
import { fileURLToPath } from "node:url";

const upstream = "https://kaanch-firozabad.dampcaramel1024.chatgpt.site";
const root = new URL("./", import.meta.url);
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".mp4": "video/mp4",
};
const port = Number(process.env.PORT || 8099);
const origin = process.env.RENDER_EXTERNAL_URL || "http://localhost:" + port;
createServer(async (req, res) => {
  const end = (code, message = "") => {
    res.writeHead(code);
    res.end(message);
  };
  try {
    const url = new URL(req.url, origin);
    if (url.pathname === "/healthz") return end(200, "OK");
    if (url.pathname === "/api/workshop") {
      const headers = new Headers({
        "X-Kaanch-Guest": req.headers["x-kaanch-guest"] || "",
      });
      let body;
      if (req.method === "POST") {
        if (
          req.headers.origin !== origin ||
          req.headers["content-type"] !== "application/json"
        )
          return end(403);
        const data = [];
        let length = 0;
        for await (const part of req) {
          length += part.length;
          if (length > 116000) return end(413);
          data.push(part);
        }
        body = Buffer.concat(data);
        headers.set("content-type", "application/json");
        headers.set("origin", upstream);
      } else if (req.method !== "GET") return end(405);
      const response = await fetch(upstream + "/api/workshop" + url.search, {
        headers,
        body,
        method: req.method,
        redirect: "error",
        signal: AbortSignal.timeout(20000),
      });
      const json = await response.json();
      res.writeHead(response.status, {
        "content-type": "application/json",
        "cache-control": "private,no-store",
      });
      res.end(JSON.stringify(json));
      return;
    }
    if (!["GET", "HEAD"].includes(req.method)) return end(405);
    const name = url.pathname.slice(1) || "index.html";
    if (
      !/^(index\.html|(?:style|cinema)\.css|(?:app|plus|try|voice|glass|cinema)\.js|KAANCH-demo\.mp4|assets\/[a-zA-Z0-9_-]+[.][\w]+)$/.test(
        name,
      )
    )
      return end(404);
    const path = fileURLToPath(new URL(name, root));
    const { size } = await stat(path);
    const h = {
      "content-type": types[extname(name)] || "application/octet-stream",
      "x-content-type-options": "nosniff",
      "cache-control": "no-cache",
      "accept-ranges": "bytes",
    };
    let start = 0,
      endByte = size - 1;
    const r = req.headers.range;
    if (r) {
      const m = /^bytes=(\d*)-(\d*)$/.exec(r);
      if (!m || !(m[1] || m[2])) return end(416);
      start = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2]));
      if (m[1] && m[2]) endByte = Math.min(endByte, Number(m[2]));
      if (start > endByte) {
        res.setHeader("content-range", "bytes */" + size);
        return end(416);
      }
      h["content-range"] = "bytes " + start + "-" + endByte + "/" + size;
    }
    res.writeHead(r ? 206 : 200, {
      ...h,
      "content-length": endByte - start + 1,
    });
    if (req.method === "HEAD") return res.end();
    createReadStream(path, { start, end: endByte })
      .on("error", () => res.destroy())
      .pipe(res);
  } catch (e) {
    if (!res.headersSent) end(e.code === "ENOENT" ? 404 : 502, "Unavailable");
    else res.destroy();
  }
}).listen(port, "0.0.0.0");
