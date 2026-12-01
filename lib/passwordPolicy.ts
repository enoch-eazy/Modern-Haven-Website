// Mirrors src/utils/passwordPolicy.js in the modern-haven-admin-api repo so the form can show live feedback.
// The API is the source of truth: keep the two in step when changing a rule.

export const PASSWORD_MIN = 10;
const PASSWORD_MAX_BYTES = 72;

const COMMON_WORDS = [
    "password", "passw0rd", "qwerty", "qwertyuiop", "asdfgh", "zxcvbn", "letmein", "welcome",
    "admin", "administrator", "iloveyou", "monkey", "dragon", "football", "baseball", "sunshine",
    "princess", "master", "shadow", "superman", "batman", "trustno", "whatever", "freedom",
    "starwars", "login", "secret", "changeme", "default", "abcdef", "abcabc", "lagos", "nigeria",
    "jesus", "blessing", "modernhaven", "haven",
];
const SEQUENCES = ["0123456789", "9876543210", "abcdefghijklmnopqrstuvwxyz", "qwertyuiop", "asdfghjkl", "zxcvbnm"];

function hasSequence(value: string, length = 4) {
    const lower = value.toLowerCase();
    return SEQUENCES.some((seq) => {
        for (let i = 0; i + length <= seq.length; i += 1) if (lower.includes(seq.slice(i, i + length))) return true;
        return false;
    });
}

export type PasswordContext = { firstName?: string; lastName?: string; email?: string };
export type PasswordRule = { id: string; label: string; met: boolean };

/** Every rule with whether `password` meets it, in the order shown to the user. */
export function passwordRules(password: string, context: PasswordContext = {}): PasswordRule[] {
    const lower = password.toLowerCase();
    const letters = lower.replace(/[^a-z]/g, "");
    const personal = [context.firstName, context.lastName, (context.email ?? "").split("@")[0]]
        .map((part) => (part ?? "").trim().toLowerCase())
        .filter((part) => part.length >= 3);

    return [
        { id: "length", label: `At least ${PASSWORD_MIN} characters`, met: password.length >= PASSWORD_MIN && new TextEncoder().encode(password).length <= PASSWORD_MAX_BYTES },
        { id: "upper", label: "An uppercase letter", met: /[A-Z]/.test(password) },
        { id: "lower", label: "A lowercase letter", met: /[a-z]/.test(password) },
        { id: "number", label: "A number", met: /[0-9]/.test(password) },
        { id: "symbol", label: "A symbol, like ! @ # or ?", met: /[^A-Za-z0-9]/.test(password) },
        {
            id: "pattern",
            label: "No common words, sequences (1234, abcd) or repeats (aaa)",
            met:
                password.length > 0 &&
                !/^\s|\s$/.test(password) &&
                !/(.)\1\1/.test(password) &&
                !hasSequence(password) &&
                !COMMON_WORDS.some((word) => letters === word || (word.length >= 5 && letters.includes(word))),
        },
        { id: "personal", label: "Doesn't include your name or email", met: password.length > 0 && !personal.some((part) => lower.includes(part)) },
    ];
}

/** 0 (empty) to 4 (strong). Every rule must pass to reach 3; length beyond the minimum earns the 4th. */
export function passwordScore(password: string, context: PasswordContext = {}) {
    if (!password) return 0;
    const rules = passwordRules(password, context);
    const metCount = rules.filter((rule) => rule.met).length;
    if (metCount < rules.length) return metCount <= 3 ? 1 : 2;
    return password.length >= 14 ? 4 : 3;
}

export const isStrongPassword = (password: string, context: PasswordContext = {}) =>
    passwordRules(password, context).every((rule) => rule.met);
