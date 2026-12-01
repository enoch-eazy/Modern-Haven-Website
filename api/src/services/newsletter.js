import { Subscriber } from "../models/Subscriber.js";

/**
 * Adds `email` to the newsletter, or re-activates it if they'd unsubscribed.
 * @returns {Promise<{ subscriber: object, token: string, joined: boolean }>} `joined` is false if
 *   they were already subscribed, so callers can skip sending the same welcome email twice.
 */
export async function subscribe(email, source = "website") {
  const existing = await Subscriber.findOne({ email }).select("+unsubscribeToken");
  if (existing && !existing.unsubscribedAt) {
    return { subscriber: existing, token: existing.unsubscribeToken, joined: false };
  }

  const subscriber = existing ?? new Subscriber({ email, source });
  subscriber.unsubscribedAt = undefined;
  subscriber.subscribedAt = new Date();
  try {
    await subscriber.save();
  } catch (error) {
    // Two requests for the same email at once: the other one already added it.
    if (error?.code === 11000) {
      const winner = await Subscriber.findOne({ email }).select("+unsubscribeToken");
      return { subscriber: winner, token: winner.unsubscribeToken, joined: false };
    }
    throw error;
  }
  return { subscriber, token: subscriber.unsubscribeToken, joined: true };
}

/** Unsubscribes whoever holds `token`. Returns false for an unknown token. */
export async function unsubscribe(token) {
  const subscriber = await Subscriber.findOne({ unsubscribeToken: token });
  if (!subscriber) return false;
  if (!subscriber.unsubscribedAt) {
    subscriber.unsubscribedAt = new Date();
    await subscriber.save();
  }
  return true;
}

export const activeSubscriberCount = () => Subscriber.countDocuments({ unsubscribedAt: { $exists: false } });
