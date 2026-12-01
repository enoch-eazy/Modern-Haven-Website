import { Router } from "express";
import rateLimit, { ipKeyGenerator } from "express-rate-limit";
import { z } from "zod";
import { isTest } from "../config/env.js";
import { requireAuth, signToken } from "../middleware/auth.js";
import { DeliveryZone } from "../models/DeliveryZone.js";
import { GENDERS, User } from "../models/User.js";
import { passwordProblems } from "../utils/passwordPolicy.js";
import { sendOtpEmail, sendSignupEmails } from "../services/mailer.js";
import { subscribe } from "../services/newsletter.js";
import { OTP_LENGTH, consumeCode, discardCode, issueCode } from "../services/otp.js";
import { HttpError, badRequest, conflict, forbidden, unauthorized } from "../utils/httpError.js";
import { phoneNumber } from "../utils/phone.js";
import { parse } from "../utils/validate.js";

const router = Router();

const limiterDefaults = {
  windowMs: 15 * 60 * 1000,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  skip: () => isTest,
  message: { error: "Too many attempts, please try again in a few minutes" },
};

// Endpoints that send email: limited per client IP.
const emailLimiter = rateLimit({ ...limiterDefaults, limit: 10 });

// Endpoints where a password or code can be guessed: limited per account (and IP). Logins arrive
// via the storefront's server, so an IP-only limit would throttle every customer at once.
const guessLimiter = rateLimit({
  ...limiterDefaults,
  limit: 10,
  keyGenerator: (req) => `${String(req.body?.email ?? "").trim().toLowerCase()}|${ipKeyGenerator(req.ip ?? "")}`,
});

const email = z.string().trim().toLowerCase().email("Enter a valid email address");
// Length and content rules live in passwordProblems() so they can see the person's name/email.
const password = z.string().min(1, "Password is required").max(256);

/** Adds a field error for each password rule that fails. */
const checkPassword = (data, ctx, context = data) => {
  for (const message of passwordProblems(data.password, context)) {
    ctx.addIssue({ code: "custom", path: ["password"], message });
  }
  if (data.confirmPassword !== undefined && data.confirmPassword !== data.password) {
    ctx.addIssue({ code: "custom", path: ["confirmPassword"], message: "Passwords don't match" });
  }
};

const MIN_AGE = 13;
const dateOfBirth = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Enter your date of birth")
  .transform((value) => new Date(`${value}T00:00:00Z`))
  .refine((date) => !Number.isNaN(date.getTime()), "Enter a valid date")
  .refine((date) => {
    const now = new Date();
    const cutoff = new Date(Date.UTC(now.getUTCFullYear() - MIN_AGE, now.getUTCMonth(), now.getUTCDate()));
    return date <= cutoff;
  }, `You must be at least ${MIN_AGE} to create an account`)
  .refine((date) => date.getUTCFullYear() >= new Date().getUTCFullYear() - 120, "Enter a valid date of birth");
const code = z
  .string()
  .trim()
  .regex(new RegExp(`^\\d{${OTP_LENGTH}}$`), `Enter the ${OTP_LENGTH}-digit code`);

const registerSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required").max(60),
  lastName: z.string().trim().min(1, "Last name is required").max(60),
  email,
  phoneNumber: phoneNumber.optional(),
  dateOfBirth,
  gender: z.enum(GENDERS, { error: "Choose an option" }),
  address: z.string().trim().max(200).optional().transform((value) => value || undefined),
  landmark: z.string().trim().max(80).optional().transform((value) => value || undefined),
  acceptTerms: z.literal(true, { error: "You need to accept the terms to continue" }),
  marketingOptIn: z.boolean().optional().default(false),
  password,
  confirmPassword: z.string().optional(),
}).superRefine((data, ctx) => {
  checkPassword(data, ctx);
  // The delivery address is optional, but half of one is no use at checkout.
  if (data.address && data.address.length < 5) {
    ctx.addIssue({ code: "custom", path: ["address"], message: "Enter your full delivery address" });
  }
  if (data.address && !data.landmark) {
    ctx.addIssue({ code: "custom", path: ["landmark"], message: "Choose the closest landmark" });
  }
  if (data.landmark && !data.address) {
    ctx.addIssue({ code: "custom", path: ["address"], message: "Add the address for this landmark" });
  }
});
const loginSchema = z.object({ email, password: z.string().min(1, "Password is required") });
const emailSchema = z.object({ email });
const verifySchema = z.object({ email, code });
// Name-based rules are checked in the handler, once we know whose password it is.
const resetSchema = z
  .object({ email, code, password, confirmPassword: z.string().optional() })
  .superRefine((data, ctx) => checkPassword(data, ctx, { email: data.email }));

/** Issues a code and emails it. If the email can't be sent the code is discarded. */
async function sendCode(user, purpose) {
  const otp = await issueCode(user, purpose);
  try {
    await sendOtpEmail(user, purpose, otp);
  } catch (error) {
    await discardCode(user, purpose);
    throw error;
  }
}

const isCooldown = (error) => error instanceof HttpError && error.code === "OTP_COOLDOWN";

router.post("/register", emailLimiter, async (req, res) => {
  const data = parse(registerSchema, req.body);
  let user = await User.findOne({ email: data.email });
  if (user?.emailVerified) throw conflict("An account with that email already exists");

  // An unverified account can be registered again, e.g. if the first attempt used a typo'd
  // password or the email never arrived. It still can't be used until the code is entered.
  if (data.landmark && !(await DeliveryZone.exists({ name: data.landmark, isActive: true }))) {
    throw badRequest("Validation failed", { landmark: ["Choose a landmark from the list"] });
  }

  user ??= new User({ email: data.email });
  user.set({
    firstName: data.firstName,
    lastName: data.lastName,
    phoneNumber: data.phoneNumber,
    dateOfBirth: data.dateOfBirth,
    gender: data.gender,
    defaultAddress: data.address ? { address: data.address, landmark: data.landmark } : undefined,
    marketingOptIn: data.marketingOptIn,
    termsAcceptedAt: new Date(),
    emailVerified: false, // `role` is never taken from the request: admins use `npm run create-admin`.
  });
  await user.setPassword(data.password);
  await user.save();

  try {
    await sendCode(user, "verify-email");
  } catch (error) {
    // A code was sent moments ago and is still valid, so there's nothing more to do.
    if (!isCooldown(error)) throw error;
  }
  res.status(201).json({ email: user.email, verificationRequired: true });
});

router.post("/verify-email", guessLimiter, async (req, res) => {
  const data = parse(verifySchema, req.body);
  const user = await User.findOne({ email: data.email });
  if (user?.emailVerified) {
    throw badRequest("This email is already verified. Please log in.", undefined, "ALREADY_VERIFIED");
  }
  await consumeCode(user, "verify-email", data.code);
  user.emailVerified = true;
  await user.save();

  // The account is now real: add them to the newsletter if they opted in, then welcome them and
  // tell the admins. (The admin email says whether they subscribed, so no separate subscriber alert.)
  if (user.marketingOptIn) await subscribe(user.email, "signup");
  await sendSignupEmails(user, { subscribed: user.marketingOptIn });
  res.json({ user, token: signToken(user) });
});

router.post("/resend-verification", emailLimiter, async (req, res) => {
  const data = parse(emailSchema, req.body);
  const user = await User.findOne({ email: data.email });
  if (user && !user.emailVerified) await sendCode(user, "verify-email");
  res.json({ message: "If that account still needs verifying, we've sent a new code." });
});

router.post("/login", guessLimiter, async (req, res) => {
  const data = parse(loginSchema, req.body);
  const user = await User.findOne({ email: data.email }).select("+passwordHash");
  if (!user || !(await user.checkPassword(data.password))) {
    throw unauthorized("Incorrect email or password");
  }
  // Checked after the password so this can't be used to probe which emails are unverified.
  if (!user.emailVerified) {
    throw forbidden("Please verify your email address before logging in.", "EMAIL_NOT_VERIFIED");
  }
  res.json({ user, token: signToken(user) });
});

router.post("/forgot-password", emailLimiter, async (req, res) => {
  const data = parse(emailSchema, req.body);
  const user = await User.findOne({ email: data.email });
  if (user) {
    try {
      await sendCode(user, "reset-password");
    } catch (error) {
      if (!isCooldown(error)) throw error;
    }
  }
  // Same answer whether or not the account exists.
  res.json({ message: "If an account exists for that email, we've sent a reset code." });
});

router.post("/reset-password", guessLimiter, async (req, res) => {
  const data = parse(resetSchema, req.body);
  const user = await User.findOne({ email: data.email });
  // Checked before the code is used up, so a rejected password doesn't cost them their code.
  const problems = user ? passwordProblems(data.password, user) : [];
  if (problems.length) throw badRequest("Validation failed", { password: problems });
  await consumeCode(user, "reset-password", data.code);

  await user.setPassword(data.password);
  user.passwordChangedAt = new Date();
  // Receiving the code proves they own the inbox.
  user.emailVerified = true;
  await user.save();
  res.json({ message: "Your password has been reset. You can now log in." });
});

router.get("/me", requireAuth, (req, res) => {
  res.json({ user: req.user });
});

export default router;
