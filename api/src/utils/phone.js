import { parsePhoneNumberFromString } from "libphonenumber-js";
import { z } from "zod";

// Numbers without a +country code are read as Nigerian, so "08012345678" keeps working.
const DEFAULT_COUNTRY = "NG";

/** Returns the number in international E.164 form (+2348012345678), or null if it isn't valid. */
export function normalizePhone(value) {
  const parsed = parsePhoneNumberFromString(String(value ?? ""), DEFAULT_COUNTRY);
  return parsed?.isValid() ? parsed.number : null;
}

/** Zod field: any valid phone number for any country, stored as E.164. */
export const phoneNumber = z
  .string()
  .trim()
  .max(30)
  .transform((value, ctx) => {
    const normalized = normalizePhone(value);
    if (!normalized) {
      ctx.addIssue({ code: "custom", message: "Enter a valid phone number" });
      return z.NEVER;
    }
    return normalized;
  });
