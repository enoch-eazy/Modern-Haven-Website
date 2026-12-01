import "./setup.js"; // must come first: sets the test environment before config is read
import assert from "node:assert/strict";
import crypto from "node:crypto";
import { after, afterEach, before, beforeEach, describe, it } from "node:test";
import { env } from "../src/config/env.js";
import { DeliveryZone } from "../src/models/DeliveryZone.js";
import { Order } from "../src/models/Order.js";
import { Product } from "../src/models/Product.js";
import { api, clearDatabase, createUser, startDatabase, stopDatabase } from "./helpers.js";

before(startDatabase);
after(stopDatabase);
beforeEach(clearDatabase);

const SECRET = "sk_test_dummy";
const delivery = { address: "12 Example Street, Ojodu", landmark: "Butterfly", phoneNumber: "08012345678" };
const realFetch = globalThis.fetch;

/** Replaces fetch with a fake Paystack. `transaction` is what /transaction/verify returns. */
function fakePaystack(transaction) {
  const calls = [];
  globalThis.fetch = async (url, init) => {
    calls.push({ url: String(url), body: init?.body ? JSON.parse(init.body) : undefined });
    if (String(url).endsWith("/transaction/initialize")) {
      return Response.json({ status: true, data: { authorization_url: "https://checkout.paystack.com/abc" } });
    }
    return Response.json({ status: true, data: transaction(calls) });
  };
  return calls;
}

async function placeOrder(token, paymentMethod = "paystack") {
  await DeliveryZone.create({ name: "Butterfly", fee: 1500 });
  const product = await Product.create({ name: "Perfume", slug: "perfume", price: 20000, category: "perfumes", stock: 5 });
  const res = await api()
    .post("/api/orders")
    .set("Authorization", `Bearer ${token}`)
    .send({ items: [{ productId: product.id, quantity: 1 }], delivery, paymentMethod });
  return res;
}

describe("payments", () => {
  beforeEach(() => {
    env.paystackSecretKey = SECRET;
  });
  afterEach(() => {
    env.paystackSecretKey = undefined;
    globalThis.fetch = realFetch;
  });

  it("reports whether Paystack is configured", async () => {
    assert.equal((await api().get("/api/payments/config")).body.paystack, true);
    env.paystackSecretKey = undefined;
    assert.equal((await api().get("/api/payments/config")).body.paystack, false);
  });

  it("stores phone numbers in international format", async () => {
    const { token } = await createUser();
    const res = await placeOrder(token, "on_delivery");
    assert.equal(res.status, 201);
    assert.equal(res.body.order.delivery.phoneNumber, "+2348012345678");
    assert.equal(res.body.order.paymentMethod, "on_delivery");
  });

  it("refuses online payment when Paystack isn't configured", async () => {
    env.paystackSecretKey = undefined;
    const { token } = await createUser();
    assert.equal((await placeOrder(token)).status, 400);
  });

  it("initializes, verifies and marks the order paid", async () => {
    const { token, user } = await createUser();
    const order = (await placeOrder(token)).body.order;
    const calls = fakePaystack((all) => ({
      status: "success",
      currency: "NGN",
      amount: 21500 * 100,
      channel: "card",
      reference: all[0].body.reference,
      paid_at: "2026-11-30T10:00:00Z",
    }));

    const init = await api()
      .post("/api/payments/paystack/initialize")
      .set("Authorization", `Bearer ${token}`)
      .send({ orderId: order.id });
    assert.equal(init.status, 200);
    assert.equal(init.body.authorizationUrl, "https://checkout.paystack.com/abc");
    assert.equal(calls[0].body.amount, 2150000, "amount is sent in kobo, delivery included");
    assert.equal(calls[0].body.email, user.email);

    const verified = await api()
      .get(`/api/payments/paystack/verify/${init.body.reference}`)
      .set("Authorization", `Bearer ${token}`);
    assert.equal(verified.status, 200);
    assert.equal(verified.body.paid, true);
    assert.equal(verified.body.order.paymentStatus, "paid");
    assert.equal(verified.body.order.status, "confirmed");

    const cancel = await api().post(`/api/orders/${order.id}/cancel`).set("Authorization", `Bearer ${token}`);
    assert.equal(cancel.status, 400, "paid orders can't be self-cancelled");
  });

  it("doesn't mark the order paid when the amount doesn't match", async () => {
    const { token } = await createUser();
    const order = (await placeOrder(token)).body.order;
    fakePaystack((all) => ({ status: "success", currency: "NGN", amount: 100, reference: all[0].body.reference }));
    const init = await api()
      .post("/api/payments/paystack/initialize")
      .set("Authorization", `Bearer ${token}`)
      .send({ orderId: order.id });
    const verified = await api()
      .get(`/api/payments/paystack/verify/${init.body.reference}`)
      .set("Authorization", `Bearer ${token}`);
    assert.equal(verified.body.paid, false);
    assert.equal((await Order.findById(order.id)).paymentStatus, "unpaid");
  });

  it("won't let someone else pay for or verify your order", async () => {
    const alice = await createUser();
    const bob = await createUser();
    const order = (await placeOrder(alice.token)).body.order;
    fakePaystack(() => ({}));
    const res = await api()
      .post("/api/payments/paystack/initialize")
      .set("Authorization", `Bearer ${bob.token}`)
      .send({ orderId: order.id });
    assert.equal(res.status, 403);
  });

  it("accepts signed webhooks and rejects unsigned ones", async () => {
    const { token } = await createUser();
    const order = (await placeOrder(token)).body.order;
    const reference = "MH-TEST-1";
    await Order.updateOne({ _id: order.id }, { "payment.reference": reference });
    fakePaystack(() => ({ status: "success", currency: "NGN", amount: 2150000, reference, channel: "bank_transfer" }));

    const payload = JSON.stringify({ event: "charge.success", data: { reference } });
    const unsigned = await api()
      .post("/api/payments/paystack/webhook")
      .set("Content-Type", "application/json")
      .set("x-paystack-signature", "nope")
      .send(payload);
    assert.equal(unsigned.status, 401);
    assert.equal((await Order.findById(order.id)).paymentStatus, "unpaid");

    const signature = crypto.createHmac("sha512", SECRET).update(payload).digest("hex");
    const signed = await api()
      .post("/api/payments/paystack/webhook")
      .set("Content-Type", "application/json")
      .set("x-paystack-signature", signature)
      .send(payload);
    assert.equal(signed.status, 200);
    const saved = await Order.findById(order.id);
    assert.equal(saved.paymentStatus, "paid");
    assert.equal(saved.payment.channel, "bank_transfer");
  });
});

describe("personalised product ranking", () => {
  it("puts the shopper's department first, then unisex", async () => {
    await Product.create([
      { name: "Dress", slug: "dress", price: 1, category: "clothing", audience: "women" },
      { name: "Shirt", slug: "shirt", price: 1, category: "clothing", audience: "men" },
      { name: "Mist", slug: "mist", price: 1, category: "perfumes", audience: "unisex" },
      { name: "Tee", slug: "tee", price: 1, category: "clothing", audience: "kids" },
    ]);
    const men = await api().get("/api/products?boost=men");
    assert.deepEqual(men.body.items.slice(0, 2).map((p) => p.slug), ["shirt", "mist"]);
    assert.ok(men.body.items[0].id, "boosted results keep the usual JSON shape");
    const women = await api().get("/api/products?boost=women");
    assert.equal(women.body.items[0].slug, "dress");

    const mixed = await api().get("/api/products?audience=men,unisex");
    assert.equal(mixed.body.total, 2);
  });
});
