"use client";

import { HiCheck, HiXMark } from "react-icons/hi2";
import { passwordRules, passwordScore, type PasswordContext } from "@/lib/passwordPolicy";

const LEVELS = [
    { label: "", bar: "bg-gray-200", text: "text-gray-500" },
    { label: "Weak", bar: "bg-red-500", text: "text-red-600" },
    { label: "Almost there", bar: "bg-amber-500", text: "text-amber-700" },
    { label: "Strong", bar: "bg-emerald-500", text: "text-emerald-700" },
    { label: "Very strong", bar: "bg-emerald-500", text: "text-emerald-700" },
];

/** Strength meter plus a live checklist of the password rules. */
export function PasswordStrength({ password, context, id }: { password: string; context?: PasswordContext; id?: string }) {
    const score = passwordScore(password, context);
    const level = LEVELS[score];
    const rules = passwordRules(password, context);

    return (
        <div id={id} className="mt-3 rounded-2xl bg-gray-50 p-4 ring-1 ring-gray-200">
            <div className="flex items-center justify-between text-xs font-medium">
                <span className="text-gray-600">Password strength</span>
                <span className={level.text} aria-live="polite">{level.label}</span>
            </div>
            <div className="mt-2 grid grid-cols-4 gap-1.5" aria-hidden="true">
                {[1, 2, 3, 4].map((step) => (
                    <span key={step} className={`h-1.5 rounded-full transition-colors duration-300 ${score >= step ? level.bar : "bg-gray-200"}`} />
                ))}
            </div>
            <ul className="mt-3 grid gap-1.5 text-sm sm:grid-cols-2">
                {rules.map((rule) => (
                    <li key={rule.id} className={`flex items-start gap-2 ${rule.met ? "text-emerald-700" : "text-gray-500"} ${rule.id === "pattern" || rule.id === "personal" ? "sm:col-span-2" : ""}`}>
                        {rule.met ? <HiCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" /> : <HiXMark className="mt-0.5 size-4 shrink-0" aria-hidden="true" />}
                        <span>
                            {rule.label}
                            <span className="sr-only">{rule.met ? " (done)" : " (not yet)"}</span>
                        </span>
                    </li>
                ))}
            </ul>
        </div>
    );
}

/** "Passwords match" / "don't match" line under the confirm field, shown once they start typing. */
export function PasswordMatch({ password, confirm }: { password: string; confirm: string }) {
    if (!confirm) return null;
    const match = password === confirm;
    return (
        <p className={`mt-1.5 flex items-center gap-1.5 text-sm ${match ? "text-emerald-700" : "text-red-600"}`} aria-live="polite">
            {match ? <HiCheck className="size-4" aria-hidden="true" /> : <HiXMark className="size-4" aria-hidden="true" />}
            {match ? "Passwords match" : "Passwords don't match yet"}
        </p>
    );
}
