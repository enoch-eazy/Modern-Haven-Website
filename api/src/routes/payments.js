import { Router } from "express";
import { z } from "zod";
import { isPaystackConfigured } from "../config/env.js";
import { requireAuth } from "../middleware/auth.js";
import { Order } from "../models/Order.js";
import {
  applyTransaction,
  fetchTransaction,
  initializePayment,
  isValidWebhookSignature,
} from "../services/paystack.js";
import { forbidden, notFound } from "../utils/httpError.js";
import { objectId, parse } from "../utils/validate.js";

const router = Router();

/** Lets the storefront decide whether to offer online payment. */
router.get("/config", (_req, res) => {
  res.json({ paystack: isPaystackConfigured() });
});

async function findOwnOrder(filter, user) {
  const order = await Order.findOne(filter);
  if (!order) throw notFound("Order not found");
  if (!order.user.equals(user._id) && user.role !== "admin") throw forbidden();
  return order;
}

router.post("/paystack/initialize", requireAuth, async (req, res) => {
  const { orderId } = parse(z.object({ orderId: objectId }), req.body);
  const order = await findOwnOrder({ _id: orderId }, req.user);
  res.json(await initializePayment(order, req.user));
});

router.get("/paystack/verify/:reference", requireAuth, async (req, res) => {
  const reference = String(req.params.reference).slice(0, 100);
  const order = await findOwnOrder({ "payment.reference": reference }, req.user);
  // Already confirmed (e.g. by the webhook): no need to ask Paystack again.
  if (order.paymentStatus === "paid") return res.json({ paid: true, status: "success", order });
  const result = await applyTransaction(order, await fetchTransaction(reference));
  res.json({ ...result, order });
});

// Paystack calls this server-to-server. Anything other than a 200 makes Paystack retry later,
// which is what we want if we couldn't reach Paystack or the database just now.
router.post("/paystack/webhook", async (req, res) => {
  if (!isValidWebhookSignature(req.rawBody, req.get("x-paystack-signature"))) {
    return res.status(401).json({ error: "Invalid signature" });
  }
  const { event, data } = req.body ?? {};
  if (event === "charge.success" && data?.reference) {
    const order = await Order.findOne({ "payment.reference": data.reference });
    // Re-verify with Paystack rather than trusting the webhook body alone.
    if (order) await applyTransaction(order, await fetchTransaction(data.reference));
    else console.warn("Paystack webhook for unknown reference", data.reference);
  }
  res.sendStatus(200);
});

export default router;
