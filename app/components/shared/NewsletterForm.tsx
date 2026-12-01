"use client";

import { useState } from "react";
import { toast } from "sonner";
import { HiArrowRight } from "react-icons/hi2";
import { apiFetch, fieldErrors } from "@/lib/api";
import Spinner from "@/app/ui/Spinner";

/** Footer sign-up for the newsletter. Styled for the dark footer. */
export default function NewsletterForm() {
    const [email, setEmail] = useState("");
    const [error, setError] = useState<string>();
    const [submitting, setSubmitting] = useState(false);

    const submit = async (event: React.FormEvent) => {
        event.preventDefault();
        if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
            setError("Enter a valid email address");
            return;
        }
        setSubmitting(true);
        try {
            const { message } = await apiFetch<{ message: string }>("/api/newsletter", {
                method: "POST",
                body: JSON.stringify({ email }),
            });
            toast.success(message);
            setEmail("");
        } catch (err) {
            const message = fieldErrors(err).email ?? (err instanceof Error ? err.message : "We couldn't sign you up");
            setError(message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <form onSubmit={submit} noValidate className="mt-8 max-w-sm">
            <label htmlFor="newsletter-email" className="font-mono text-[0.7rem] font-medium uppercase tracking-[0.2em] text-white/45">
                Newsletter
            </label>
            <p className="mt-2 text-sm text-white/60">New arrivals, restocks and deals. No spam.</p>
            <div className="mt-3 flex items-center rounded-full border border-white/15 bg-white/5 p-1 focus-within:border-volt-400">
                <input
                    id="newsletter-email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(event) => {
                        setEmail(event.target.value);
                        setError(undefined);
                    }}
                    aria-invalid={!!error}
                    aria-describedby={error ? "newsletter-error" : undefined}
                    className="min-w-0 flex-1 bg-transparent px-4 py-2 text-sm text-white placeholder:text-white/35 focus:outline-none"
                />
                <button
                    type="submit"
                    disabled={submitting}
                    aria-busy={submitting}
                    aria-label="Subscribe"
                    className="grid size-9 shrink-0 place-items-center rounded-full bg-volt-400 text-white transition-colors hover:bg-volt-500 disabled:opacity-70"
                >
                    {submitting ? <Spinner className="size-4" /> : <HiArrowRight className="size-4" />}
                </button>
            </div>
            {error && (
                <p id="newsletter-error" role="alert" className="mt-2 text-sm text-red-300">
                    {error}
                </p>
            )}
        </form>
    );
}
