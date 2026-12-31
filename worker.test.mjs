import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import worker from "./worker.mjs";
import { test } from "node:test";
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
const origin = "https://kaanch.example";
async function call(user, shop, payload) {
  const url = origin + "/api/workshop" + (shop ? "?shop=" + shop : "");
  const headers = {
    origin,
    "content-type": "application/json",
    "oai-authenticated-user-id": user,
  };
  const response = await worker.fetch(
    new Request(url, {
      method: payload ? "POST" : "GET",
      headers,
      body: JSON.stringify(payload),
    }),
    env,
  );
  return { status: response.status, ...(await response.json()) };
}
test("order isolation, stock protection, pricing, revision and fulfilment", async () => {
  const { shop } = await call("maker");
  const order = {
    op: "order",
    revision: 0,
    items: [{ s: "0016", z: 1, amount: 1 }],
  };
  const a = await call("buyer", shop, order);
  assert.equal(a.orders[0].amount, 189);
  assert.equal(a.stock[1][0], 118);
  assert.equal((await call("other", shop)).orders.length, 0);
  assert.equal((await call("buyer", shop, order)).status, 409);
  assert.equal(
    (await call("buyer", shop, { op: "stock", revision: 1, z: 1, c: 1, q: 10 }))
      .status,
    403,
  );
  const updated = await call("maker", shop, {
    op: "advance",
    revision: 1,
    id: a.orders[0].id,
  });
  assert.equal(updated.orders[0].stage, 1);
  const big = await call("buyer", shop, {
    ...order,
    revision: 2,
    items: Array(10).fill({ s: "0".repeat(14), z: 1 }),
  });
  assert.equal(big.status, 409);
  assert.equal((await call("buyer", shop)).stock[1][0], 118);
});
test("mock payment link and server-side amount confirmation", async () => {
  const { shop } = await call("merchant");
  const original = global.fetch;
  try {
    Object.assign(env, {
      RAZORPAY_KEY_ID: "synthetic",
      RAZORPAY_KEY_SECRET: "synthetic",
      KAANCH_MERCHANT_STUDIO: shop,
    });
    const result = await call("client", shop, {
      op: "order",
      items: [{ s: "0", z: 0 }],
      revision: 0,
    });
    const { id } = result.orders[0];
    let mock = {
      id: "plink_demo",
      reference_id: id,
      currency: "INR",
      amount: 3600,
      status: "created",
      short_url: "https://example.com/test",
    };
    global.fetch = async () => Response.json(mock);
    assert.equal(
      (await call("client", shop, { op: "payment", id, revision: 1 })).redirect,
      mock.short_url,
    );
    mock.status = "paid";
    mock.amount_paid = 100;
    assert.equal(
      (await call("client", shop, { op: "check", id, revision: 2 })).orders[0]
        .payment,
      "Unpaid",
    );
    mock.amount_paid = 3600;
    assert.equal(
      (await call("client", shop, { op: "check", id, revision: 3 })).orders[0]
        .payment,
      "Paid",
    );
  } finally {
    global.fetch = original;
  }
});
test("workshop photo publishing, access and removal", async () => {
  const { shop } = await call("photo-maker");
  const payload = {
    op: "publishPhoto",
    revision: 0,
    s: "71111117",
    url:
      "data:image/jpeg;base64," +
      Buffer.from([255, 216, 255, ...Array(130).fill(1), 255, 217]).toString(
        "base64",
      ),
  };
  assert.equal((await call("other", shop, payload)).status, 403);
  assert.equal(
    (await call("photo-maker", shop, { ...payload, url: "invalid" })).status,
    400,
  );
  const published = await call("photo-maker", shop, payload);
  assert.equal(published.images.length, 1);
  assert.equal((await call("buyer", shop)).images[0].s, payload.s);
  assert.equal(
    (
      await call("photo-maker", shop, {
        op: "removePhoto",
        revision: 1,
        id: published.images[0].id,
      })
    ).images.length,
    0,
  );
});
