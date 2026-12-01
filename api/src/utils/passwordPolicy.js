// Password rules shared by sign-up and password reset. The storefront mirrors these in
// lib/passwordPolicy.ts for live feedback, but this file is the one that is enforced.

export const PASSWORD_MIN = 10;
// bcrypt only uses the first 72 bytes, so anything longer would be silently ignored.
export const PASSWORD_MAX_BYTES = 72;

// Base words behind most leaked passwords. A password is rejected if, once digits and symbols
// are stripped and it is lower-cased, it is one of these or is built around one of them.
const COMMON_WORDS = [
  "password", "passw0rd", "qwerty", "qwertyuiop", "asdfgh", "zxcvbn", "letmein", "welcome",
  "admin", "administrator", "iloveyou", "monkey", "dragon", "football", "baseball", "sunshine",
  "princess", "master", "shadow", "superman", "batman", "trustno", "whatever", "freedom",
  "starwars", "login", "secret", "changeme", "default", "abcdef", "abcabc", "lagos", "nigeria",
  "jesus", "blessing", "modernhaven", "haven",
];
const SEQUENCES = ["0123456789", "9876543210", "abcdefghijklmnopqrstuvwxyz", "qwertyuiop", "asdfghjkl", "zxcvbnm"];

const hasSequence = (value, length = 4) => {
  const lower = value.toLowerCase();
  for (const seq of SEQUENCES) {
    for (let i = 0; i + length <= seq.length; i += 1) {
      if (lower.includes(seq.slice(i, i + length))) return true;
    }
  }
  return false;
};

/**
 * Returns the problems with `password`, or an empty array if it is acceptable.
 * `context` holds personal details the password must not contain.
 */
export function passwordProblems(password, { firstName, lastName, email } = {}) {
  const problems = [];
  if (typeof password !== "string" || password.length === 0) return ["Password is required"];

  if (password.length < PASSWORD_MIN) problems.push(`Use at least ${PASSWORD_MIN} characters`);
  if (Buffer.byteLength(password, "utf8") > PASSWORD_MAX_BYTES) problems.push("Use 72 characters or fewer");
  if (!/[a-z]/.test(password)) problems.push("Add a lowercase letter");
  if (!/[A-Z]/.test(password)) problems.push("Add an uppercase letter");
  if (!/[0-9]/.test(password)) problems.push("Add a number");
  if (!/[^A-Za-z0-9]/.test(password)) problems.push("Add a symbol, like ! @ # or ?");
  if (/^\s|\s$/.test(password)) problems.push("Don't start or end with a space");
  if (/(.)\1\1/.test(password)) problems.push("Don't repeat the same character 3 times in a row");
  if (hasSequence(password)) problems.push("Avoid sequences like 1234, abcd or qwerty");

  const lower = password.toLowerCase();
  const letters = lower.replace(/[^a-z]/g, "");
  if (COMMON_WORDS.some((word) => letters === word || (word.length >= 5 && letters.includes(word)))) {
    problems.push("This is too close to a common password");
  }

  const personal = [firstName, lastName, String(email ?? "").split("@")[0]]
    .map((part) => String(part ?? "").trim().toLowerCase())
    .filter((part) => part.length >= 3);
  if (personal.some((part) => lower.includes(part))) {
    problems.push("Don't include your name or email address");
  }

  return problems;
}
