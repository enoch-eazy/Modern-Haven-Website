// Notifications sent to the store's own inbox (ADMIN_NOTIFY_EMAILS). Tagged "Admin" in the header.
import { paymentChannel } from "./customerEmails.js";
import {
  detailsTable,
  formatDate,
  formatNaira,
  h1,
  layout,
  orderItemsTable,
  orderItemsText,
  orderNumber,
  p,
  textFooter,
} from "./layout.js";

const fullName = (user) => [user.firstName, user.lastName].filter(Boolean).join(" ") || user.email;
const yesNo = (value) => (value ? "Yes" : "No");
const GENDERS = { female: "Female", male: "Male", prefer_not_to_say: "Prefer not to say" };

function adminEmail({ subject, heading, intro, rows, extraHtml = "", extraText = "", appUrl }) {
  const body = `
${h1(heading)}
${p(intro)}
${detailsTable(rows)}
${extraHtml}`;
  return {
    subject: `[Modern Haven] ${subject}`,
    html: layout({ title: subject, preheader: intro, body, appUrl, label: "Admin" }),
    text: [
      intro,
      "",
      ...rows.filter(([, v]) => v !== undefined && v !== null && v !== "").map(([label, value]) => `${label}: ${value}`),
      extraText ? `\n${extraText}` : "",
      "",
      textFooter(appUrl),
    ].join("\n"),
  };
}

/** A shopper has verified their email and their account is now active. */
export function adminNewCustomerEmail({ user, appUrl }) {
  return adminEmail({
    subject: `New customer: ${fullName(user)}`,
    heading: "New customer signed up",
    intro: `${fullName(user)} just created and verified a Modern Haven account.`,
    rows: [
      ["Name", fullName(user)],
      ["Email", user.email],
      ["Phone", user.phoneNumber],
      ["Gender", GENDERS[user.gender]],
      ["Delivery area", user.defaultAddress?.landmark],
      ["Newsletter", yesNo(user.marketingOptIn)],
      ["Joined", formatDate(user.createdAt ?? new Date())],
    ],
    appUrl,
  });
}

/** Paystack has confirmed payment for an order. */
export function adminPaymentReceivedEmail({ user, order, appUrl }) {
  const number = orderNumber(order);
  return adminEmail({
    subject: `Payment received: ${formatNaira(order.total)} for order #${number}`,
    heading: "New paid order",
    intro: `${fullName(user)} paid ${formatNaira(order.total)} for order #${number}. It's confirmed and ready to pack.`,
    rows: [
      ["Order", `#${number}`],
      ["Customer", fullName(user)],
      ["Email", user.email],
      ["Phone", order.delivery?.phoneNumber],
      ["Address", order.delivery?.address],
      ["Landmark", order.delivery?.landmark],
      ["Paid with", paymentChannel(order.payment?.channel)],
      ["Reference", order.payment?.reference],
      ["Paid at", formatDate(order.payment?.paidAt ?? new Date())],
      ["Notes", order.notes],
      ["Status", order.status === "cancelled" ? "CANCELLED: refund needed" : order.status],
    ],
    extraHtml: orderItemsTable(order),
    extraText: orderItemsText(order),
    appUrl,
  });
}

/** Someone joined the newsletter. */
export function adminNewSubscriberEmail({ subscriber, total, appUrl }) {
  return adminEmail({
    subject: `New newsletter subscriber: ${subscriber.email}`,
    heading: "New newsletter subscriber",
    intro: `${subscriber.email} subscribed to the newsletter.`,
    rows: [
      ["Email", subscriber.email],
      ["Signed up from", subscriber.source === "signup" ? "Account sign-up" : "Website form"],
      ["Date", formatDate(subscriber.subscribedAt ?? new Date())],
      ["Active subscribers", total],
    ],
    appUrl,
  });
}
