// Paystack (https://paystack.com/docs/api/transaction): card, bank transfer and USSD payments in Naira.
// Flow: initialize a transaction for an order -> the shopper pays on Paystack's checkout page ->
// Paystack redirects back to the storefront, which asks us to verify -> we mark the order paid.
// The webhook does the same verification server-to-server, so a closed tab still gets the order paid.
import crypto from "node:crypto";
import { env, isPaystackConfigured } from "../config/env.js";
import { Order } from "../models/Order.js";
import { User } from "../models/User.js";
import { sendPaymentEmails } from "./mailer.js";
import { HttpError, badRequest, serviceUnavailable } from "../utils/httpError.js";

const PAYSTACK_URL = "https://api.paystack.co";
const CURRENCY = "NGN";

/** Prices are whole Naira; Paystack amounts are in kobo. */
export const toKobo = (naira) => Math.round(naira * 100);

async function paystack(path, init = {}) {
  if (!isPaystackConfigured()) throw serviceUnavailable("Online payment isn't available right now.");
  let res;
  try {
    res = await fetch(`${PAYSTACK_URL}${path}`, {
      ...init,
      headers: {
        Authorization: `Bearer ${env.paystackSecretKey}`,
        "Content-Type": "application/json",
        ...init.headers,
      },
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    throw serviceUnavailable("We couldn't reach our payment provider. Please try again.");
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok || body.status !== true) {
    console.error("Paystack error:", res.status, body.message);
    throw new HttpError(502, "Our payment provider couldn't process that. Please try again.");
  }
  return body.data;
}

/** A fresh, unique reference for each payment attempt (Paystack rejects reused references). */
const newReference = (order) => `MH-${order.id.slice(-8)}-${crypto.randomBytes(4).toString("hex")}`.toUpperCase();

/** Starts a Paystack transaction for `order` and returns where to send the shopper. */
export async function initializePayment(order, user) {
  if (order.status === "cancelled") throw badRequest("This order was cancelled, so it can't be paid for.");
  if (order.paymentStatus === "paid") throw badRequest("This order has already been paid for.");

  const reference = newReference(order);
  const data = await paystack("/transaction/initialize", {
    method: "POST",
    body: JSON.stringify({
      email: user.email,
      amount: toKobo(order.total),
      currency: CURRENCY,
      reference,
      callback_url: `${env.appUrl}/checkout/complete`,
      metadata: {
        orderId: order.id,
        cancel_action: `${env.appUrl}/checkout/complete?reference=${reference}&cancelled=1`,
      },
    }),
  });

  order.paymentMethod = "paystack";
  order.set("payment.reference", reference);
  await order.save();
  return { authorizationUrl: data.authorization_url, reference };
}

/**
 * Applies a Paystack transaction to its order. Only a successful charge for the exact amount and
 * currency marks the order paid; anything else leaves it unpaid. Safe to call more than once.
 */
export async function applyTransaction(order, transaction) {
  const success =
    transaction?.status === "success" &&
    transaction.currency === CURRENCY &&
    transaction.amount === toKobo(order.total);

  if (success && order.paymentStatus !== "paid") {
    // The redirect and the webhook often arrive together. Only the request that flips the order
    // from unpaid to paid goes on to send the receipt, so nobody gets it twice.
    const claimed = await Order.findOneAndUpdate(
      { _id: order._id, paymentStatus: { $ne: "paid" } },
      {
        $set: {
          paymentStatus: "paid",
          paymentMethod: "paystack",
          payment: {
            reference: transaction.reference,
            channel: transaction.channel,
            paidAt: transaction.paid_at ? new Date(transaction.paid_at) : new Date(),
          },
        },
      },
      { new: true },
    );
    if (claimed) {
      // Paid orders are confirmed straight away. A cancelled order stays cancelled (and paid), so an
      // admin can see it needs a refund.
      if (claimed.status === "pending") {
        claimed.status = "confirmed";
        await claimed.save();
      }
      const user = await User.findById(claimed.user);
      if (user) await sendPaymentEmails(claimed, user);
      order.set(claimed.toObject());
    } else {
      // Someone else just marked it paid: pick up their result.
      order.set((await Order.findById(order._id)).toObject());
    }
  } else if (!success && transaction?.status === "success") {
    console.error(`Paystack amount/currency mismatch for order ${order.id}`, transaction.reference);
  }
  return { paid: order.paymentStatus === "paid", status: transaction?.status ?? "unknown" };
}

/** Asks Paystack for the outcome of `reference`. */
export function fetchTransaction(reference) {
  return paystack(`/transaction/verify/${encodeURIComponent(reference)}`);
}

/** Checks the x-paystack-signature header: an HMAC-SHA512 of the raw body with our secret key. */
export function isValidWebhookSignature(rawBody, signature) {
  if (!isPaystackConfigured() || !rawBody || typeof signature !== "string") return false;
  const expected = crypto.createHmac("sha512", env.paystackSecretKey).update(rawBody).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
