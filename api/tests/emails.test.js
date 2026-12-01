import "./setup.js"; // must come first: sets the test environment before config is read
import assert from "node:assert/strict";
import { after, afterEach, before, beforeEach, describe, it } from "node:test";
import { env } from "../src/config/env.js";
import { DeliveryZone } from "../src/models/DeliveryZone.js";
import { Product } from "../src/models/Product.js";
import { Subscriber } from "../src/models/Subscriber.js";
import { outbox } from "../src/services/mailer.js";
import { api, clearDatabase, createUser, startDatabase, stopDatabase } from "./helpers.js";

const ADMIN = "store@example.com";

before(startDatabase);
after(stopDatabase);
beforeEach(async () => {
  await clearDatabase();
  outbox.length = 0;
  env.adminNotifyEmails = [ADMIN];
});
afterEach(() => {
  env.adminNotifyEmails = [];
});

const to = (address) => outbox.filter((mail) => mail.to === address);

describe("emails: sign-up", () => {
  it("welcomes the shopper, alerts the admin and subscribes them if they opted in", async () => {
    const shopper = {
      firstName: "Ada",
      lastName: "Obi",
      email: "ada@example.com",
      dateOfBirth: "1995-04-12",
      gender: "female",
      acceptTerms: true,
      marketingOptIn: true,
      password: "Tr0pical-Mango#Kite",
    };
    await api().post("/api/auth/register").send(shopper).expect(201);
    assert.equal(to(ADMIN).length, 0, "admins hear about verified accounts only");
    const code = outbox.at(-1).text.match(/Your code: (\d{6})/)[1];
    await api().post("/api/auth/verify-email").send({ email: shopper.email, code }).expect(200);

    const welcome = to(shopper.email).at(-1);
    assert.equal(welcome.subject, "Welcome to Modern Haven");
    assert.match(welcome.html, /Welcome to Modern Haven, Ada!/);
    assert.match(welcome.text, /newsletter/);

    const [alert] = to(ADMIN);
    assert.match(alert.subject, /New customer: Ada Obi/);
    assert.equal(alert.replyTo, shopper.email);
    assert.match(alert.text, /Newsletter: Yes/);

    const subscriber = await Subscriber.findOne({ email: shopper.email });
    assert.equal(subscriber.source, "signup");
  });
});

describe("emails: payment", () => {
  const realFetch = globalThis.fetch;
  afterEach(() => {
    env.paystackSecretKey = undefined;
    globalThis.fetch = realFetch;
  });

  it("sends one receipt and one admin alert, even when verify and the webhook both confirm", async () => {
    env.paystackSecretKey = "sk_test_dummy";
    const { token, user } = await createUser({ firstName: "Tunde" });
    await DeliveryZone.create({ name: "Berger", fee: 1500 });
    const product = await Product.create({ name: "Smart Watch", slug: "smart-watch", price: 20000, category: "gadgets", stock: 5 });
    const { body } = await api()
      .post("/api/orders")
      .set("Authorization", `Bearer ${token}`)
      .send({
        items: [{ productId: product.id, quantity: 1 }],
        delivery: { address: "12 Example Street", landmark: "Berger", phoneNumber: "08012345678" },
        paymentMethod: "paystack",
      })
      .expect(201);

    let reference;
    globalThis.fetch = async (url, init) => {
      if (String(url).endsWith("/transaction/initialize")) {
        reference = JSON.parse(init.body).reference;
        return Response.json({ status: true, data: { authorization_url: "https://checkout.paystack.com/x" } });
      }
      return Response.json({ status: true, data: { status: "success", currency: "NGN", amount: 2150000, reference, channel: "card" } });
    };
    await api().post("/api/payments/paystack/initialize").set("Authorization", `Bearer ${token}`).send({ orderId: body.order.id }).expect(200);

    // Both confirmations at once, like a real redirect racing the webhook.
    const verify = () => api().get(`/api/payments/paystack/verify/${reference}`).set("Authorization", `Bearer ${token}`);
    const results = await Promise.all([verify(), verify()]);
    assert.ok(results.every((res) => res.body.paid));

    const receipts = to(user.email);
    assert.equal(receipts.length, 1, "exactly one receipt");
    assert.match(receipts[0].subject, /^Payment received for order #/);
    assert.match(receipts[0].text, /Amount paid: .*21,500/);
    assert.match(receipts[0].text, /Paid with: Card/);

    const alerts = to(ADMIN);
    assert.equal(alerts.length, 1, "exactly one admin alert");
    assert.match(alerts[0].subject, /Payment received: .*21,500/);
    assert.match(alerts[0].text, /Smart Watch x 1/);
  });
});

describe("emails: newsletter", () => {
  it("subscribes once, emails a working unsubscribe link and alerts the admin", async () => {
    const res = await api().post("/api/newsletter").send({ email: " Fan@Example.com " });
    assert.equal(res.status, 201);

    const welcome = to("fan@example.com").at(-1);
    assert.equal(welcome.subject, "You're subscribed to Modern Haven");
    const [alert] = to(ADMIN);
    assert.match(alert.subject, /New newsletter subscriber: fan@example.com/);
    assert.match(alert.text, /Active subscribers: 1/);

    // Subscribing again is answered the same way but sends nothing new.
    await api().post("/api/newsletter").send({ email: "fan@example.com" }).expect(201);
    assert.equal(outbox.length, 2);

    const token = welcome.text.match(/unsubscribe\?token=([a-f0-9]+)/)[1];
    await api().post("/api/newsletter/unsubscribe").send({ token: "0".repeat(48) }).expect(400);
    await api().post("/api/newsletter/unsubscribe").send({ token }).expect(200);
    assert.ok((await Subscriber.findOne({ email: "fan@example.com" })).unsubscribedAt);

    // Re-subscribing after unsubscribing welcomes them back.
    await api().post("/api/newsletter").send({ email: "fan@example.com" }).expect(201);
    assert.equal(outbox.length, 4);
    assert.equal((await Subscriber.findOne({ email: "fan@example.com" })).unsubscribedAt, undefined);
  });

  it("rejects invalid emails", async () => {
    const res = await api().post("/api/newsletter").send({ email: "not-an-email" });
    assert.equal(res.status, 400);
    assert.equal(outbox.length, 0);
  });

  it("sends no admin alert when no admin inbox is configured", async () => {
    env.adminNotifyEmails = [];
    await api().post("/api/newsletter").send({ email: "quiet@example.com" }).expect(201);
    assert.equal(outbox.length, 1);
  });
});
