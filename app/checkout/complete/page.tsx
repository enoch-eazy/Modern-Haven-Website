"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { Suspense, useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { HiOutlineCheckCircle, HiOutlineClock, HiOutlineXCircle } from "react-icons/hi2";
import { apiFetch, type Order } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { startPaystackPayment } from "@/lib/payments";
import { buttonClasses } from "../../ui/button";
import { ButtonLabel, PageLoader } from "../../ui/Spinner";
import { sectionPadding } from "../../styles/styles";
import CheckoutSteps from "../../components/checkout/CheckoutSteps";

type Result = { paid: boolean; status: string; order: Order };

// Paystack statuses that may still turn into a payment (e.g. a bank transfer that hasn't landed).
const STILL_PROCESSING = new Set(["ongoing", "pending", "processing", "queued"]);

function OrderSummary({ order }: { order: Order }) {
    return (
        <div className="mt-8 rounded-3xl bg-card p-6 text-left ring-1 ring-gray-200">
            <p className="text-sm text-gray-500">Order #{order.id.slice(-8).toUpperCase()}</p>
            <ul className="mt-3 divide-y divide-gray-100 text-sm">
                {order.items.map((item) => (
                    <li key={item.product} className="flex justify-between gap-4 py-2">
                        <span>{item.name} <span className="text-gray-500">× {item.quantity}</span></span>
                        <span className="font-medium">{formatPrice(item.price * item.quantity)}</span>
                    </li>
                ))}
            </ul>
            <div className="mt-3 flex justify-between border-t border-gray-200 pt-3 font-semibold">
                <span>Total</span>
                <span>{formatPrice(order.total)}</span>
            </div>
            <p className="mt-3 text-sm text-gray-600">Delivering to {order.delivery.address} (near {order.delivery.landmark}).</p>
        </div>
    );
}

function PaymentResult({ onPaid }: { onPaid: () => void }) {
    const params = useSearchParams();
    const reference = params.get("reference") ?? params.get("trxref");
    const cancelled = params.get("cancelled") === "1";
    const { data: session, status } = useSession();
    const [result, setResult] = useState<Result | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [checking, setChecking] = useState(false);
    const [retrying, setRetrying] = useState(false);

    const verify = useCallback(async () => {
        if (!reference || !session?.accessToken) return;
        setChecking(true);
        try {
            setResult(await apiFetch<Result>(`/api/payments/paystack/verify/${encodeURIComponent(reference)}`, { token: session.accessToken }));
            setError(null);
        } catch (e) {
            setError(e instanceof Error ? e.message : "We couldn't check your payment");
        } finally {
            setChecking(false);
        }
    }, [reference, session?.accessToken]);

    useEffect(() => {
        verify();
    }, [verify]);

    const paid = result?.paid ?? false;
    useEffect(() => {
        if (paid) onPaid();
    }, [paid, onPaid]);

    const retry = async () => {
        if (!result || !session?.accessToken) return;
        setRetrying(true);
        try {
            await startPaystackPayment(result.order.id, session.accessToken);
        } catch (e) {
            toast.error(e instanceof Error ? e.message : "We couldn't start the payment");
            setRetrying(false);
        }
    };

    if (!reference) {
        return (
            <div className="mx-auto max-w-md py-16 text-center">
                <h1 className="text-3xl font-bold text-ink">No payment to show</h1>
                <p className="mt-3 text-gray-600">You can see all your orders and their payment status on your orders page.</p>
                <Link href="/orders" className={buttonClasses({ className: "mt-8" })}>My orders</Link>
            </div>
        );
    }
    if (status === "loading") return <PageLoader label="Checking your payment…" />;
    if (!session) {
        const back = `/checkout/complete?reference=${encodeURIComponent(reference)}`;
        return (
            <div className="mx-auto max-w-md py-16 text-center">
                <h1 className="text-3xl font-bold text-ink">Log in to see your payment</h1>
                <p className="mt-3 text-gray-600">Your payment is safe. Log in again and we&apos;ll show you how it went.</p>
                <Link href={`/login?callbackUrl=${encodeURIComponent(back)}`} className={buttonClasses({ className: "mt-8" })}>Log in</Link>
            </div>
        );
    }
    if (error && !result) {
        return (
            <div className="mx-auto max-w-md py-16 text-center">
                <h1 className="text-3xl font-bold text-ink">We couldn&apos;t check your payment</h1>
                <p className="mt-3 text-gray-600">{error} If you were charged, don&apos;t pay again: your order will update as soon as we hear from Paystack.</p>
                <div className="mt-8 flex justify-center gap-3">
                    <button type="button" onClick={verify} disabled={checking} className={buttonClasses()}>
                        <ButtonLabel loading={checking} loadingText="Checking…">Try again</ButtonLabel>
                    </button>
                    <Link href="/orders" className={buttonClasses({ variant: "outline" })}>My orders</Link>
                </div>
            </div>
        );
    }
    if (!result) return <PageLoader label="Checking your payment…" />;

    if (result.paid) {
        return (
            <div className="mx-auto max-w-lg py-12 text-center">
                <span className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-50 text-emerald-700">
                    <HiOutlineCheckCircle className="size-9" />
                </span>
                <h1 className="mt-6 text-3xl font-bold text-ink">Payment received</h1>
                <p className="mt-3 text-gray-600">Thank you! Your order is confirmed and we&apos;re getting it ready. We&apos;ve emailed your receipt to {session.user?.email ?? "you"}, and we&apos;ll call you before delivery.</p>
                <OrderSummary order={result.order} />
                <div className="mt-8 flex justify-center gap-3">
                    <Link href={`/orders?placed=${result.order.id}`} className={buttonClasses()}>Track my order</Link>
                    <Link href="/shop" className={buttonClasses({ variant: "outline" })}>Keep shopping</Link>
                </div>
            </div>
        );
    }

    const processing = STILL_PROCESSING.has(result.status) && !cancelled;
    return (
        <div className="mx-auto max-w-lg py-12 text-center">
            <span className={`mx-auto grid size-16 place-items-center rounded-full ${processing ? "bg-amber-50 text-amber-700" : "bg-red-50 text-red-600"}`}>
                {processing ? <HiOutlineClock className="size-9" /> : <HiOutlineXCircle className="size-9" />}
            </span>
            <h1 className="mt-6 text-3xl font-bold text-ink">
                {processing ? "Payment still processing" : cancelled ? "Payment cancelled" : "Payment didn't go through"}
            </h1>
            <p className="mt-3 text-gray-600">
                {processing
                    ? "Bank transfers can take a few minutes. We'll confirm your order as soon as it lands, so there's no need to pay again."
                    : "You haven't been charged. Your order is saved, so you can try again whenever you're ready."}
            </p>
            {result.order.status === "cancelled" ? (
                <p className="mt-3 text-sm text-gray-500">This order has been cancelled.</p>
            ) : null}
            <OrderSummary order={result.order} />
            <div className="mt-8 flex flex-wrap justify-center gap-3">
                {processing ? (
                    <button type="button" onClick={verify} disabled={checking} className={buttonClasses()}>
                        <ButtonLabel loading={checking} loadingText="Checking…">Check again</ButtonLabel>
                    </button>
                ) : result.order.status !== "cancelled" ? (
                    <button type="button" onClick={retry} disabled={retrying} className={buttonClasses()}>
                        <ButtonLabel loading={retrying} loadingText="Opening Paystack…">Try payment again</ButtonLabel>
                    </button>
                ) : null}
                <Link href="/orders" className={buttonClasses({ variant: "outline" })}>My orders</Link>
            </div>
        </div>
    );
}

export default function CheckoutCompletePage() {
    const [paid, setPaid] = useState(false);
    return (
        <div className={`${sectionPadding} py-10 pb-20`}>
            <CheckoutSteps current={paid ? "Done" : "Payment"} />
            <Suspense fallback={<PageLoader label="Checking your payment…" />}>
                <PaymentResult onPaid={() => setPaid(true)} />
            </Suspense>
        </div>
    );
}
