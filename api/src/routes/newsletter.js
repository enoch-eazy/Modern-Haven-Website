import { Router } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { isTest } from "../config/env.js";
import { sendNewsletterEmails } from "../services/mailer.js";
import { activeSubscriberCount, subscribe, unsubscribe } from "../services/newsletter.js";
import { badRequest } from "../utils/httpError.js";
import { parse } from "../utils/validate.js";

const router = Router();

const limiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  skip: () => isTest,
  message: { error: "Too many attempts, please try again later" },
});

router.post("/", limiter, async (req, res) => {
  const { email } = parse(z.object({ email: z.string().trim().toLowerCase().email("Enter a valid email address") }), req.body);
  const { subscriber, token, joined } = await subscribe(email, "website");
  if (joined) await sendNewsletterEmails(subscriber, { token, total: await activeSubscriberCount() });
  // Same answer either way, so this can't be used to check who's subscribed.
  res.status(201).json({ message: "You're on the list! Check your inbox for a welcome email." });
});

router.post("/unsubscribe", limiter, async (req, res) => {
  const { token } = parse(z.object({ token: z.string().trim().min(10).max(100) }), req.body);
  if (!(await unsubscribe(token))) throw badRequest("This unsubscribe link isn't valid. It may have been copied incompletely.");
  res.json({ message: "You've been unsubscribed. You won't get any more newsletter emails from us." });
});

export default router;
