import nodemailer from "nodemailer";
import { env, isMailConfigured, isProduction, isTest } from "../config/env.js";
import { adminNewCustomerEmail, adminNewSubscriberEmail, adminPaymentReceivedEmail } from "../emails/adminEmails.js";
import { newsletterWelcomeEmail, paymentReceiptEmail, welcomeEmail } from "../emails/customerEmails.js";
import { otpEmail } from "../emails/otpEmail.js";
import { serviceUnavailable } from "../utils/httpError.js";
import { OTP_TTL_MINUTES } from "./otp.js";

let transporter;
function getTransporter() {
  transporter ??= nodemailer.createTransport({
    host: env.mail.host,
    port: env.mail.port,
    secure: env.mail.port === 465,
    auth: { user: env.mail.user, pass: env.mail.pass },
  });
  return transporter;
}

/**
 * Emails sent while SMTP isn't configured (development and tests). Newest last, capped.
 * Tests read codes from here; in development the email is also printed to the console.
 */
export const outbox = [];

export async function sendMail({ to, subject, html, text, replyTo }) {
  if (!isMailConfigured) {
    if (isProduction) {
      throw serviceUnavailable("We can't send emails right now. Please try again later or contact us.");
    }
    outbox.push({ to, subject, html, text, replyTo });
    if (outbox.length > 20) outbox.shift();
    if (!isTest) console.info(`\n[mail] SMTP not configured, printing instead.\nTo: ${to}\nSubject: ${subject}\n${text}\n`);
    return;
  }

  try {
    await getTransporter().sendMail({ from: env.mail.from, to, subject, html, text, replyTo });
  } catch (error) {
    console.error("Failed to send email", error);
    throw serviceUnavailable("We couldn't send the email. Please try again in a moment.");
  }
}

/**
 * For notifications (welcome, receipts, admin alerts): a failed email is logged, never thrown, so it
 * can't fail the sign-up or payment it's reporting on. Still awaited, because on Vercel work left
 * running after the response is sent may be cut off.
 */
async function sendQuietly(message) {
  try {
    await sendMail(message);
  } catch (error) {
    console.error(`Notification email "${message.subject}" to ${message.to} was not sent:`, error.message);
  }
}

/** Sends an admin notification to every address in ADMIN_NOTIFY_EMAILS. No-op if there are none. */
function notifyAdmins(message, { replyTo } = {}) {
  if (!env.adminNotifyEmails.length) return;
  return sendQuietly({ ...message, to: env.adminNotifyEmails.join(", "), replyTo });
}

export function sendOtpEmail(user, purpose, code) {
  const message = otpEmail({
    purpose,
    code,
    firstName: user.firstName,
    expiresInMinutes: OTP_TTL_MINUTES,
    appUrl: env.appUrl,
  });
  return sendMail({ to: user.email, ...message });
}

/** A new account was verified: welcome the shopper and tell the admins. */
export async function sendSignupEmails(user, { subscribed = false } = {}) {
  await Promise.all([
    sendQuietly({ to: user.email, ...welcomeEmail({ user, appUrl: env.appUrl, subscribed }) }),
    notifyAdmins(adminNewCustomerEmail({ user, appUrl: env.appUrl }), { replyTo: user.email }),
  ]);
}

/** An order was just paid: send the shopper a receipt and tell the admins. */
export async function sendPaymentEmails(order, user) {
  await Promise.all([
    sendQuietly({ to: user.email, ...paymentReceiptEmail({ user, order, appUrl: env.appUrl }) }),
    notifyAdmins(adminPaymentReceivedEmail({ user, order, appUrl: env.appUrl }), { replyTo: user.email }),
  ]);
}

/** Someone joined the newsletter from the website. */
export async function sendNewsletterEmails(subscriber, { token, total }) {
  const unsubscribeUrl = `${env.appUrl}/newsletter/unsubscribe?token=${encodeURIComponent(token)}`;
  await Promise.all([
    sendQuietly({ to: subscriber.email, ...newsletterWelcomeEmail({ appUrl: env.appUrl, unsubscribeUrl }) }),
    notifyAdmins(adminNewSubscriberEmail({ subscriber, total, appUrl: env.appUrl }), { replyTo: subscriber.email }),
  ]);
}
