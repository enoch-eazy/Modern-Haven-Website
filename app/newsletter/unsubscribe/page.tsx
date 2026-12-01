"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { HiOutlineCheckCircle, HiOutlineEnvelope } from "react-icons/hi2";
import { apiFetch } from "@/lib/api";
import { buttonClasses } from "../../ui/button";
import { ButtonLabel, PageLoader } from "../../ui/Spinner";
import { sectionPadding } from "../../styles/styles";

// Unsubscribing takes a click rather than happening on page load, because email security scanners
// open every link in a message and would otherwise unsubscribe people without them knowing.
function Unsubscribe() {
    const token = useSearchParams().get("token");
    const [state, setState] = useState<"idle" | "working" | "done">("idle");
    const [error, setError] = useState<string>();

    const confirm = async () => {
        setState("working");
        setError(undefined);
        try {
            await apiFetch("/api/newsletter/unsubscribe", { method: "POST", body: JSON.stringify({ token }) });
            setState("done");
        } catch (e) {
            setError(e instanceof Error ? e.message : "We couldn't unsubscribe you. Please try again.");
            setState("idle");
        }
    };

    if (state === "done") {
        return (
            <>
                <span className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-50 text-emerald-700">
                    <HiOutlineCheckCircle className="size-9" />
                </span>
                <h1 className="mt-6 text-3xl font-bold text-ink">You&apos;ve been unsubscribed</h1>
                <p className="mt-3 text-gray-600">You won&apos;t get any more newsletter emails from us. Order receipts and account emails still arrive as normal.</p>
                <Link href="/shop" className={buttonClasses({ className: "mt-8" })}>Back to the shop</Link>
            </>
        );
    }

    return (
        <>
            <span className="mx-auto grid size-16 place-items-center rounded-full bg-brand-900 text-volt-400 dark:bg-brand-800">
                <HiOutlineEnvelope className="size-8" />
            </span>
            <h1 className="mt-6 text-3xl font-bold text-ink">Unsubscribe from the newsletter?</h1>
            {token ? (
                <>
                    <p className="mt-3 text-gray-600">You&apos;ll stop getting new arrivals and deals from Modern Haven. You can sign up again any time from the bottom of any page.</p>
                    {error && <p role="alert" className="mt-4 text-sm text-red-600">{error}</p>}
                    <div className="mt-8 flex justify-center gap-3">
                        <button type="button" onClick={confirm} disabled={state === "working"} className={buttonClasses()}>
                            <ButtonLabel loading={state === "working"} loadingText="Unsubscribing…">Unsubscribe</ButtonLabel>
                        </button>
                        <Link href="/" className={buttonClasses({ variant: "outline" })}>Keep me subscribed</Link>
                    </div>
                </>
            ) : (
                <p className="mt-3 text-gray-600">This link is missing its unsubscribe code. Please use the link from the bottom of one of our emails.</p>
            )}
        </>
    );
}

export default function UnsubscribePage() {
    return (
        <div className={`${sectionPadding} mx-auto max-w-lg py-20 text-center`}>
            <Suspense fallback={<PageLoader />}>
                <Unsubscribe />
            </Suspense>
        </div>
    );
}
