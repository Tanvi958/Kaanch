const json = (data, status = 200) =>
  Response.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
const uid = () => crypto.randomUUID();
const prices = [36, 38, 34, 40, 39, 37, 79, 99];
const price = (s) => [...s].reduce((sum, c) => sum + prices[c], 0);
const valid = (v, n) => Number.isInteger(v) && v >= 0 && v < n;
const initial = () => ({
  stock: Array.from({ length: 4 }, () => Array(6).fill(120)),
  orders: [],
  maker: "Noor Glass Workshop",
});
const keyPattern = /^[a-f0-9-]{36}$/;
async function api(request, env, url) {
  const db = env.DB;
  const signed = request.headers.get("oai-authenticated-user-id");
  const guest = request.headers.get("X-Kaanch-Guest") || "";
  if (!signed && !keyPattern.test(guest))
    return json({ error: "Missing guest session" }, 401);
  const actor = signed ? "user/" + signed : "guest/" + guest;
  const find = async (shop) =>
    shop
      ? db.prepare("SELECT * FROM studios WHERE id=?").bind(shop).first()
      : db.prepare("SELECT * FROM studios WHERE owner=?").bind(actor).first();
  const shop = url.searchParams.get("shop");
  let record = await find(shop);
  if (!record && !shop) {
    await db
      .prepare(
        "INSERT OR IGNORE INTO studios (owner,id,revision,content) VALUES (?,?,0,?)",
      )
      .bind(actor, uid(), JSON.stringify(initial()))
      .run();
    record = await find(null);
  }
  if (!record) return json({ error: "Workshop not found" }, 404);
  const owner = actor === record.owner,
    state = JSON.parse(record.content);
  const live = Boolean(
    env.RAZORPAY_KEY_ID &&
    env.RAZORPAY_KEY_SECRET &&
    env.KAANCH_MERCHANT_STUDIO === record.id,
  );
  const verified = Boolean(env.KAANCH_VERIFIED_STUDIO === record.id);

  const pass = url.searchParams.get("passport");
  if (pass && request.method === "GET") {
    const o = state.orders.find((o) => o.id === pass);
    if (!o) return json({ error: "Unknown batch" }, 404);
    const { id, date, z, s, stage } = o;
    return json({ id, date, z, s, stage, maker: state.maker, verified });
  }
  const view = () => ({
    shop: record.id,
    owner,
    signed: !!signed,
    stock: state.stock,
    revision: record.revision,
    maker: state.maker,
    verified,
    live,
    images: state.images || [],
    orders: state.orders
      .filter((o) => owner || o.customer === actor)
      .map(({ customer, link, ...o }) => ({ ...o, mine: customer === actor })),
  });
  if (request.method === "GET") return json(view());
  if (
    request.method !== "POST" ||
    request.headers.get("origin") !== url.origin ||
    request.headers.get("content-type") !== "application/json"
  )
    return json({ error: "Invalid request" }, 403);
  const body = await request.text();
  if (body.length > 116000) return json({ error: "Request too large" }, 413);
  const {
    op,
    z,
    c,
    q,
    items,
    id,
    revision,
    maker,
    url: urlData,
    s: design,
  } = JSON.parse(body);
  if (!owner && !["order", "payment", "check"].includes(op))
    return json({ error: "Workshop access required" }, 403);
  if (revision !== record.revision)
    return json({ error: "Inventory changed. Refresh and try again." }, 409);
  let redirect;
  if (op === "stock" && valid(z, 4) && valid(c, 6) && valid(q, 100000))
    state.stock[z][c] = q;
  else if (
    op === "maker" &&
    !verified &&
    typeof maker === "string" &&
    /^[\p{L}\p{M}0-9 .-]{2,50}$/u.test(maker)
  )
    state.maker = maker;
  else if (op === "publishPhoto") {
    const images = (state.images ??= []);
    if (images.length >= 6)
      return json({ error: "Remove a photo before adding another." }, 400);
    if (
      typeof urlData !== "string" ||
      urlData.length > 115000 ||
      !/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+=*$/.test(urlData) ||
      typeof design !== "string" ||
      !/^[0-7]{1,28}$/.test(design) ||
      !/[0-5]/.test(design)
    )
      return json({ error: "Check the design and image." }, 400);
    let jpg;
    try {
      jpg = atob(urlData.slice(23));
    } catch {
      return json({ error: "Invalid photo." }, 400);
    }
    if (jpg.length < 120 || !jpg.endsWith("\xff\xd9"))
      return json({ error: "Invalid JPEG." }, 400);
    images.unshift({ id: uid(), s: design, url: urlData });
  } else if (op === "removePhoto") {
    if (!state.images?.some((p) => p.id === id))
      return json({ error: "Photo missing" }, 404);
    state.images = state.images.filter((p) => p.id !== id);
  } else if (op === "order") {
    if (
      !Array.isArray(items) ||
      !items.length ||
      items.length > 24 ||
      items.length + state.orders.length > 800
    )
      return json(
        {
          error: "Limit is 24 sets per order and 800 sets per pilot workshop.",
        },
        400,
      );
    for (const item of items) {
      const { s, z } = item;
      if (
        !valid(z, 4) ||
        typeof s !== "string" ||
        !/^[0-7]{1,28}$/.test(s) ||
        !/[0-5]/.test(s)
      )
        return json({ error: "Check your design" }, 400);
      for (const n of s)
        if (+n < 6 && --state.stock[z][n] < 0)
          return json({ error: "Insufficient stock for this bag" }, 409);
      state.orders.unshift({
        id: uid(),
        date: new Date().toISOString().slice(0, 10),
        customer: actor,
        s,
        z,
        stage: 0,
        amount: price(s),
        payment: live && signed ? "Unpaid" : "Demo",
      });
    }
  } else {
    const order = state.orders.find((o) => o.id === id);
    if (!order) return json({ error: "Order not found" }, 404);
    if (
      op === "advance" &&
      owner &&
      order.stage < 2 &&
      order.payment !== "Unpaid"
    )
      order.stage++;
    else if (
      live &&
      signed &&
      order.customer === actor &&
      order.payment === "Unpaid" &&
      ["payment", "check"].includes(op)
    ) {
      const base = "https://api.razorpay.com/v1/payment_links";
      const headers = {
        "Content-Type": "application/json",
        Authorization:
          "Basic " + btoa(env.RAZORPAY_KEY_ID + ":" + env.RAZORPAY_KEY_SECRET),
      };
      const create = !order.link;
      if (create && op === "check")
        return json({ error: "Start checkout first" }, 400);
      const res = await fetch(create ? base : base + "/" + order.link, {
        headers,
        method: create ? "POST" : "GET",
        body: create
          ? JSON.stringify({
              amount: order.amount * 100,
              currency: "INR",
              description: "KAANCH glass bangles",
              reference_id: id,
            })
          : undefined,
      });
      if (!res.ok)
        return json(
          { error: "Payment provider unavailable. No payment confirmed." },
          502,
        );
      const info = await res.json();
      if (
        info.reference_id !== id ||
        info.amount !== order.amount * 100 ||
        info.currency !== "INR"
      )
        return json({ error: "Payment could not be verified" }, 409);
      order.link = info.id;
      if (info.status === "paid" && info.amount_paid === info.amount)
        order.payment = "Paid";
      else if (op === "payment" && info.short_url?.startsWith("https://"))
        redirect = info.short_url;
    } else return json({ error: "Action unavailable" }, 403);
  }
  const result = await db
    .prepare(
      "UPDATE studios SET content=?,revision=revision+1 WHERE id=? AND revision=?",
    )
    .bind(JSON.stringify(state), record.id, record.revision)
    .run();
  if (!result.meta.changes)
    return json(
      { error: "Another device updated stock. Refresh and retry." },
      409,
    );
  record.revision++;
  return json({ ...view(), redirect });
}
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/workshop") {
      try {
        return await api(request, env, url);
      } catch (e) {
        console.error(e.message);
        return json({ error: "Workshop unavailable. Retry shortly." }, 503);
      }
    }
    if (env.ASSETS) return env.ASSETS.fetch(request);
    return new Response("Not found", { status: 404 });
  },
};
