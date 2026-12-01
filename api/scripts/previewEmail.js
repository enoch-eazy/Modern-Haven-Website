// Writes every email template to an HTML file so you can open it in a browser: `npm run email:preview`.
import { mkdir, writeFile } from "node:fs/promises";
import { adminNewCustomerEmail, adminNewSubscriberEmail, adminPaymentReceivedEmail } from "../src/emails/adminEmails.js";
import { newsletterWelcomeEmail, paymentReceiptEmail, welcomeEmail } from "../src/emails/customerEmails.js";
import { otpEmail } from "../src/emails/otpEmail.js";

const appUrl = "http://localhost:4000";
const user = {
  firstName: "Ada",
  lastName: "Obi",
  email: "ada@example.com",
  phoneNumber: "+2348012345678",
  gender: "female",
  marketingOptIn: true,
  defaultAddress: { address: "12 Example Street, Ojodu", landmark: "Berger" },
  createdAt: new Date(),
};
const order = {
  id: "6750c0ffee1234567890abcd",
  items: [
    { name: "Wireless Noise-Cancelling Headphones", price: 85000, quantity: 1 },
    { name: "Eau de Parfum 100ml", price: 42000, quantity: 2 },
  ],
  subtotal: 169000,
  delivery: { address: "12 Example Street, Ojodu", landmark: "Berger", phoneNumber: "+2348012345678", fee: 1500 },
  total: 170500,
  status: "confirmed",
  notes: "Please call before arriving.",
  payment: { reference: "MH-C0FFEE12-9A8B7C6D", channel: "card", paidAt: new Date() },
};
const subscriber = { email: "ada@example.com", source: "website", subscribedAt: new Date() };

const emails = {
  "verify-email": otpEmail({ purpose: "verify-email", code: "482915", firstName: "Ada", expiresInMinutes: 10, appUrl }),
  "reset-password": otpEmail({ purpose: "reset-password", code: "482915", firstName: "Ada", expiresInMinutes: 10, appUrl }),
  welcome: welcomeEmail({ user, appUrl, subscribed: true }),
  "payment-receipt": paymentReceiptEmail({ user, order, appUrl }),
  "newsletter-welcome": newsletterWelcomeEmail({ appUrl, unsubscribeUrl: `${appUrl}/newsletter/unsubscribe?token=example` }),
  "admin-new-customer": adminNewCustomerEmail({ user, appUrl }),
  "admin-payment-received": adminPaymentReceivedEmail({ user, order, appUrl }),
  "admin-new-subscriber": adminNewSubscriberEmail({ subscriber, total: 42, appUrl }),
};

const dir = new URL("../email-previews/", import.meta.url);
await mkdir(dir, { recursive: true });
for (const [name, { subject, html }] of Object.entries(emails)) {
  await writeFile(new URL(`${name}.html`, dir), html);
  console.log(`${subject}\n  -> api/email-previews/${name}.html`);
}
