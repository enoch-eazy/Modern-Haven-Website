import dotenv from "dotenv";

dotenv.config({ quiet: true });

const list = (value, fallback) =>
  (value || fallback)
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

export const env = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: Number(process.env.PORT ?? 5000),
  // MONGODB_URL is accepted too, because the storefront's .env already uses that name.
  mongoUri: process.env.MONGODB_URI ?? process.env.MONGODB_URL,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? "7d",
  corsOrigins: list(process.env.CORS_ORIGINS, "http://localhost:4000,http://localhost:3000"),
  // Public storefront URL, used for links inside emails.
  appUrl: (process.env.APP_URL ?? "http://localhost:4000").replace(/\/$/, ""),
  mail: {
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 587),
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
    // Gmail only sends "from" the account itself (or a verified alias), so default to SMTP_USER.
    from: process.env.MAIL_FROM || (process.env.SMTP_USER ? `Modern Haven <${process.env.SMTP_USER}>` : "Modern Haven <no-reply@modernhaven.local>"),
  },
  // Who gets admin notifications (new customers, paid orders, newsletter sign-ups). Comma-separated.
  // Defaults to the store's own inbox (SMTP_USER).
  adminNotifyEmails: list(process.env.ADMIN_NOTIFY_EMAILS, process.env.SMTP_USER ?? ""),
  // Paystack secret key (sk_test_… or sk_live_…). Without it, online payment is switched off
  // and checkout falls back to pay on delivery.
  paystackSecretKey: process.env.PAYSTACK_SECRET_KEY,
};

export const isProduction = env.nodeEnv === "production";
export const isTest = env.nodeEnv === "test";
export const isMailConfigured = Boolean(env.mail.host && env.mail.user && env.mail.pass);
export const isPaystackConfigured = () => Boolean(env.paystackSecretKey);

export function assertRequiredEnv() {
  const missing = [];
  if (!env.mongoUri) missing.push("MONGODB_URI");
  if (!env.jwtSecret) missing.push("JWT_SECRET");
  if (missing.length) {
    throw new Error(`Missing required environment variables: ${missing.join(", ")}`);
  }
  if (isProduction && env.jwtSecret.length < 32) {
    throw new Error("JWT_SECRET must be at least 32 characters in production");
  }
  if (isProduction && !isMailConfigured) {
    console.warn(
      "SMTP_HOST / SMTP_USER / SMTP_PASS are not set: verification and password-reset emails cannot be sent.",
    );
  }
}
