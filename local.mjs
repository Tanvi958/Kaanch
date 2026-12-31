import { createServer } from "node:http";
import { extname } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";

import worker from "./worker.mjs";

const sql = new DatabaseSync(":memory:");
sql.exec(
  readFileSync(new URL("./drizzle/0000_studios.sql", import.meta.url), "utf8"),
);
const env = {
  DB: {
    prepare(query) {
      return {
        bind(...args) {
          let s = sql.prepare(query);
          return {
            first: () => s.get(...args),
            run: () => ({ meta: s.run(...args) }),
          };
        },
      };
    },
  },
};
const types = {
  ".js": "text/javascript",
  ".html": "text/html",
  ".css": "text/css",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".mp4": "video/mp4",
};
const base = "http://localhost:8080";
const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, base);
    if (url.pathname === "/api/workshop") {
      const headers = new Headers();
      for (const key of ["x-kaanch-guest", "origin", "content-type"])
        if (req.headers[key]) headers.set(key, req.headers[key]);
      const response = await worker.fetch(
        new Request(url, {
          headers,
          method: req.method,
          body: req.method === "POST" ? req : undefined,
          duplex: "half",
        }),
        env,
      );
      res.writeHead(response.status, Object.fromEntries(response.headers));
      return res.end(Buffer.from(await response.arrayBuffer()));
    }
    let file = url.pathname === "/" ? "index.html" : url.pathname.slice(1);
    if (
      !/^(index\.html|(?:style|cinema)\.css|(?:app|plus|try|voice|glass|cinema)\.js|KAANCH-demo\.mp4|assets\/[a-zA-Z0-9_.-]+)$/.test(
        file,
      )
    )
      throw Error();
    let data = readFileSync(new URL("./" + file, import.meta.url));
    res.writeHead(200, {
      "Content-Type": types[extname(file)] || "text/plain",
    });
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end("Unavailable in local preview");
  }
});
server.listen(8080, "127.0.0.1", () => console.log(base));
