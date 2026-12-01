import crypto from "node:crypto";
import mongoose from "mongoose";

export const SUBSCRIBER_SOURCES = ["website", "signup"];

const subscriberSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    source: { type: String, enum: SUBSCRIBER_SOURCES, default: "website" },
    subscribedAt: { type: Date, default: Date.now },
    // Set when they unsubscribe; cleared if they subscribe again.
    unsubscribedAt: { type: Date },
    // Secret used in the unsubscribe link, so nobody can unsubscribe someone else by guessing.
    unsubscribeToken: {
      type: String,
      default: () => crypto.randomBytes(24).toString("hex"),
      index: true,
      select: false,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform(_doc, ret) {
        delete ret._id;
        delete ret.__v;
        delete ret.unsubscribeToken;
        return ret;
      },
    },
  },
);

subscriberSchema.virtual("isActive").get(function isActive() {
  return !this.unsubscribedAt;
});

export const Subscriber = mongoose.models.Subscriber ?? mongoose.model("Subscriber", subscriberSchema);
