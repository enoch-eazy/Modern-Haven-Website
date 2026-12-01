import mongoose from "mongoose";
import bcrypt from "bcryptjs";

export const ROLES = ["customer", "admin"];
export const GENDERS = ["female", "male", "prefer_not_to_say"];

// bcrypt cost: 12 is ~250ms per hash, slow enough to make offline guessing expensive.
// Hashes made at the old cost of 10 still verify; they're upgraded on the next password change.
const BCRYPT_COST = 12;

const userSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true, maxlength: 60 },
    lastName: { type: String, required: true, trim: true, maxlength: 60 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // International E.164 format, e.g. +2348012345678 (older accounts may have 0801…).
    phoneNumber: { type: String, trim: true, maxlength: 20 },
    dateOfBirth: { type: Date },
    gender: { type: String, enum: GENDERS },
    // Saved at sign-up (optional) and used to pre-fill checkout.
    defaultAddress: {
      address: { type: String, trim: true, maxlength: 200 },
      landmark: { type: String, trim: true, maxlength: 80 },
    },
    marketingOptIn: { type: Boolean, default: false },
    termsAcceptedAt: { type: Date },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ROLES, default: "customer" },
    // Defaults to true so accounts created before email verification existed (and admins made
    // with `npm run create-admin`) keep working. Self-service sign-ups set it to false explicitly.
    emailVerified: { type: Boolean, default: true },
    // Tokens issued before this moment are rejected, so a password reset signs out other devices.
    passwordChangedAt: { type: Date, select: false },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform(_doc, ret) {
        delete ret._id;
        delete ret.__v;
        delete ret.passwordHash;
        delete ret.passwordChangedAt;
        return ret;
      },
    },
  },
);

userSchema.methods.setPassword = async function setPassword(password) {
  this.passwordHash = await bcrypt.hash(password, BCRYPT_COST);
};

userSchema.methods.checkPassword = function checkPassword(password) {
  return bcrypt.compare(password, this.passwordHash);
};

export const User = mongoose.models.User ?? mongoose.model("User", userSchema);
