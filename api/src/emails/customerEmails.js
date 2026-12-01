// Emails sent to shoppers. Each returns { subject, html, text }.
import {
  button,
  detailsTable,
  escapeHtml,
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

const CHANNELS = { card: "Card", bank: "Bank", bank_transfer: "Bank transfer", ussd: "USSD", mobile_money: "Mobile money", qr: "QR" };
export const paymentChannel = (channel) => CHANNELS[channel] ?? (channel ? String(channel) : "Paystack");

/** Sent once the shopper has verified their email. */
export function welcomeEmail({ user, appUrl, subscribed = false }) {
  const name = user.firstName || "there";
  const newsletter = subscribed
    ? "You're also on our newsletter list, so you'll hear about new arrivals and deals first."
    : "";
  const body = `
${h1(`Welcome to Modern Haven, ${name}!`)}
${p("Your account is ready. Gadgets, clothing, perfumes, jewelry and makeup for the whole family, all in one cart.")}
${p("Save your delivery details at checkout and track every order from your account.")}
${newsletter ? p(newsletter) : ""}
${button("Start shopping", `${appUrl}/shop`)}
${p("Questions about a product or delivery? Just reply to this email.", { muted: true, size: 13 })}`;

  return {
    subject: "Welcome to Modern Haven",
    html: layout({ title: "Welcome to Modern Haven", preheader: "Your account is ready. Here's how to get started.", body, appUrl }),
    text: [
      `Hi ${name},`,
      "",
      "Welcome to Modern Haven! Your account is ready.",
      newsletter,
      "",
      `Start shopping: ${appUrl}/shop`,
      "",
      "Questions? Just reply to this email.",
      "",
      textFooter(appUrl),
    ]
      .filter((line, i, all) => line !== "" || all[i - 1] !== "")
      .join("\n"),
  };
}

/** Sent when Paystack confirms an order has been paid. */
export function paymentReceiptEmail({ user, order, appUrl }) {
  const number = orderNumber(order);
  const name = user.firstName || "there";
  const details = [
    ["Order", `#${number}`],
    ["Amount paid", formatNaira(order.total)],
    ["Paid with", paymentChannel(order.payment?.channel)],
    ["Date", formatDate(order.payment?.paidAt ?? new Date())],
    ["Reference", order.payment?.reference],
    ["Deliver to", `${order.delivery?.address}, ${order.delivery?.landmark}`],
  ];
  const body = `
${h1("Payment received, thank you!")}
${p(`Hi ${name}, we've received your payment for order #${number}. Your order is confirmed and we're getting it ready.`)}
${detailsTable(details)}
${orderItemsTable(order)}
${button("View your order", `${appUrl}/orders`)}
${p("We'll call you on the number you gave us before we deliver. Keep this email as your receipt.", { muted: true, size: 13 })}`;

  return {
    subject: `Payment received for order #${number}`,
    html: layout({
      title: "Payment received",
      preheader: `We've received ${formatNaira(order.total)} for order #${number}.`,
      body,
      appUrl,
    }),
    text: [
      `Hi ${name},`,
      "",
      `We've received your payment for order #${number}. Your order is confirmed.`,
      "",
      ...details.filter(([, v]) => v).map(([label, value]) => `${label}: ${value}`),
      "",
      orderItemsText(order),
      "",
      `View your order: ${appUrl}/orders`,
      "Keep this email as your receipt.",
      "",
      textFooter(appUrl),
    ].join("\n"),
  };
}

/** Sent when someone joins the newsletter from the website. */
export function newsletterWelcomeEmail({ appUrl, unsubscribeUrl }) {
  const body = `
${h1("You're on the list!")}
${p("Thanks for subscribing to the Modern Haven newsletter. You'll be the first to hear about new arrivals, restocks and deals across gadgets, fashion and beauty.")}
${p("We only email when there's something worth sharing.")}
${button("Browse new arrivals", `${appUrl}/shop?sort=newest`)}`;

  return {
    subject: "You're subscribed to Modern Haven",
    html: layout({
      title: "You're on the list",
      preheader: "New arrivals, restocks and deals, straight to your inbox.",
      body,
      appUrl,
      footerNote: `Didn't sign up, or changed your mind? <a href="${escapeHtml(unsubscribeUrl)}" style="color:#5d6470;">Unsubscribe</a>.`,
    }),
    text: [
      "You're on the list!",
      "",
      "Thanks for subscribing to the Modern Haven newsletter. You'll be the first to hear about new arrivals, restocks and deals.",
      "",
      `Browse new arrivals: ${appUrl}/shop?sort=newest`,
      "",
      `Unsubscribe: ${unsubscribeUrl}`,
      "",
      textFooter(appUrl),
    ].join("\n"),
  };
}
