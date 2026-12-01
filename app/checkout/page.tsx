"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { HiOutlineBanknotes, HiOutlineCreditCard, HiOutlineLockClosed } from "react-icons/hi2";
import { ApiError, apiFetch, type DeliveryZone, type Order, type PaymentMethod } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { fetchPaymentConfig, startPaystackPayment } from "@/lib/payments";
import { buttonClasses } from "../ui/button";
import Listbox from "../ui/Listbox";
import PhoneInput, { isValidPhone } from "../ui/PhoneInput";
import { ButtonLabel, PageLoader, Skeleton } from "../ui/Spinner";
import { sectionPadding } from "../styles/styles";
import { Icons } from "../ui/icons";
import { useCart } from "../components/cart/CartProvider";
import CheckoutSteps from "../components/checkout/CheckoutSteps";
import ProductImage from "../components/product/ProductImage";

type FieldErrors = Partial<Record<"address" | "landmark" | "phoneNumber", string>>;

function FieldError({ id, message }: { id: string; message?: string }) {
    if (!message) return null;
    return (
        <span id={id} className="mt-1.5 flex items-center gap-1.5 text-sm text-amber-700">
            <Icons.OutlineWarningIcon width={16} height={16} /> {message}
        </span>
    );
}

function CheckoutSkeleton() {
    return (
        <div className={`${sectionPadding} py-10 pb-20`} role="status" aria-label="Loading checkout">
            <Skeleton className="h-7 w-full max-w-xl rounded-full" />
            <Skeleton className="mt-8 h-9 w-48" />
            <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_400px]">
                <div className="space-y-5 rounded-3xl bg-card p-6 ring-1 ring-gray-200 md:p-8">
                    <Skeleton className="h-5 w-40" />
                    {Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-12" />)}
                </div>
                <div className="space-y-4 rounded-3xl bg-card p-6 ring-1 ring-gray-200">
                    <Skeleton className="h-5 w-32" />
                    <Skeleton className="h-14" />
                    <Skeleton className="h-14" />
                    <Skeleton className="h-12 rounded-full" />
                </div>
            </div>
        </div>
    );
}

const PAYMENT_OPTIONS: { value: PaymentMethod; title: string; text: string; icon: React.ReactNode }[] = [
    {
        value: "paystack",
        title: "Pay now",
        text: "Card, bank transfer or USSD through Paystack's secure checkout.",
        icon: <HiOutlineCreditCard className="size-6" />,
    },
    {
        value: "on_delivery",
        title: "Pay on delivery",
        text: "Pay by cash or transfer when your order arrives. We'll call to confirm first.",
        icon: <HiOutlineBanknotes className="size-6" />,
    },
];

export default function CheckoutPage() {
    const router = useRouter();
    const { data: session, status } = useSession();
    const { items, subtotal, ready, clear } = useCart();
    const [zones, setZones] = useState<DeliveryZone[] | null>(null);
    const [zonesError, setZonesError] = useState<string | null>(null);
    const [paystackEnabled, setPaystackEnabled] = useState<boolean | null>(null);
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("paystack");
    const [form, setForm] = useState({ address: "", landmark: "", phoneNumber: "", notes: "" });
    const [errors, setErrors] = useState<FieldErrors>({});
    const [submitting, setSubmitting] = useState(false);
    const [leaving, setLeaving] = useState<string | null>(null);

    useEffect(() => {
        apiFetch<{ zones: DeliveryZone[] }>("/api/delivery-zones")
            .then(({ zones }) => setZones(zones))
            .catch((error) => setZonesError(error instanceof Error ? error.message : "Couldn't load delivery areas"));
        fetchPaymentConfig().then(({ paystack }) => {
            setPaystackEnabled(paystack);
            if (!paystack) setPaymentMethod("on_delivery");
        });
    }, []);

    // Pre-fill from the address and phone saved at sign-up, without overwriting anything typed.
    useEffect(() => {
        if (!session?.accessToken) return;
        apiFetch<{ user: { phoneNumber?: string; defaultAddress?: { address?: string; landmark?: string } } }>("/api/auth/me", {
            token: session.accessToken,
        })
            .then(({ user }) =>
                setForm((current) => ({
                    ...current,
                    address: current.address || user.defaultAddress?.address || "",
                    landmark: current.landmark || user.defaultAddress?.landmark || "",
                    phoneNumber: current.phoneNumber || user.phoneNumber || "",
                })),
            )
            .catch(() => {}); // Pre-filling is a convenience; the form still works empty.
    }, [session?.accessToken]);

    const zone = zones?.find((z) => z.name === form.landmark);
    const total = subtotal + (zone?.fee ?? 0);

    const setField = (name: keyof typeof form, value: string) => {
        setForm((current) => ({ ...current, [name]: value }));
        setErrors((current) => ({ ...current, [name]: undefined }));
    };

    const validate = () => {
        const next: FieldErrors = {};
        if (form.address.trim().length < 5) next.address = "Please enter your delivery address";
        if (!form.landmark) next.landmark = "Please select the closest landmark";
        if (!isValidPhone(form.phoneNumber)) next.phoneNumber = "Enter a phone number we can reach you on";
        setErrors(next);
        const first = Object.keys(next)[0];
        if (first) document.getElementById(first)?.focus();
        return !first;
    };

    const placeOrder = async (event: React.FormEvent) => {
        event.preventDefault();
        if (!validate() || !session?.accessToken) return;
        setSubmitting(true);
        let order: Order;
        try {
            ({ order } = await apiFetch<{ order: Order }>("/api/orders", {
                method: "POST",
                token: session.accessToken,
                body: JSON.stringify({
                    items: items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
                    delivery: { address: form.address, landmark: form.landmark, phoneNumber: form.phoneNumber },
                    paymentMethod,
                    notes: form.notes || undefined,
                }),
            }));
        } catch (error) {
            if (error instanceof ApiError && error.status === 401) {
                toast.error("Your session has expired. Please log in again.");
                await signOut({ callbackUrl: "/login?callbackUrl=/checkout" });
                return;
            }
            toast.error(error instanceof Error ? error.message : "We couldn't place your order");
            setSubmitting(false);
            return;
        }

        // The order now holds the items (and their stock), so the cart can be emptied either way.
        // Swap to a loader first, so "Nothing to check out" never flashes.
        if (paymentMethod === "on_delivery") {
            setLeaving("Taking you to your orders…");
            clear();
            toast.success("Order placed! We'll call you to confirm delivery.");
            router.push(`/orders?placed=${order.id}`);
            return;
        }

        setLeaving("Opening secure payment…");
        clear();
        try {
            await startPaystackPayment(order.id, session.accessToken);
        } catch (error) {
            // The order exists but isn't paid: they can retry from the orders page.
            toast.error(error instanceof Error ? error.message : "We couldn't start the payment");
            router.push(`/orders?unpaid=${order.id}`);
        }
    };

    if (leaving) return <PageLoader label={leaving} />;
    if (!ready || status === "loading") return <CheckoutSkeleton />;

    if (items.length === 0) {
        return (
            <div className="mx-auto max-w-md px-4 py-24 text-center">
                <h1 className="text-3xl font-bold text-ink">Nothing to check out</h1>
                <p className="mt-3 text-gray-600">Your cart is empty.</p>
                <Link href="/shop" className={buttonClasses({ className: "mt-8" })}>Browse products</Link>
            </div>
        );
    }

    if (!session) {
        return (
            <div className={`${sectionPadding} py-10 pb-20`}>
                <CheckoutSteps current="Delivery" />
                <div className="mx-auto mt-16 max-w-md text-center">
                    <span className="mx-auto grid size-16 place-items-center rounded-full bg-brand-50 text-brand-700">
                        <HiOutlineLockClosed className="size-8" />
                    </span>
                    <h1 className="mt-6 text-3xl font-bold text-ink">Log in to pay</h1>
                    <p className="mt-3 text-gray-600">
                        You need an account to pay and track your delivery. It takes a minute, and your cart will be waiting right here.
                    </p>
                    <div className="mt-8 flex justify-center gap-3">
                        <Link href="/login?callbackUrl=/checkout" className={buttonClasses()}>Log in</Link>
                        <Link href="/signup?callbackUrl=/checkout" className={buttonClasses({ variant: "outline" })}>Create account</Link>
                    </div>
                </div>
            </div>
        );
    }

    const methods = PAYMENT_OPTIONS.filter((option) => option.value !== "paystack" || paystackEnabled);
    const payLabel = paymentMethod === "paystack" ? `Pay ${formatPrice(total)}` : "Place order";

    return (
        <div className={`${sectionPadding} py-10 pb-20`}>
            <CheckoutSteps current="Delivery" />
            <div className="mt-8 flex flex-wrap items-end justify-between gap-3">
                <h1 className="text-3xl font-bold tracking-tight text-ink md:text-4xl">Checkout</h1>
                <Link href="/cart" className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-ink">
                    <Icons.ArrowLeft /> Back to cart
                </Link>
            </div>

            <form onSubmit={placeOrder} noValidate className="mt-8 grid gap-8 lg:grid-cols-[1fr_400px]">
                <div className="space-y-8">
                    <section className="rounded-3xl bg-card p-6 ring-1 ring-gray-200 md:p-8" aria-labelledby="delivery-heading">
                        <h2 id="delivery-heading" className="text-lg font-semibold text-gray-900">1. Delivery details</h2>
                        <div className="mt-6 grid gap-5">
                            <div>
                                <label htmlFor="address" className="mb-1.5 block text-sm font-medium text-gray-800">Delivery address</label>
                                <input
                                    id="address"
                                    value={form.address}
                                    onChange={(event) => setField("address", event.target.value)}
                                    autoComplete="street-address"
                                    placeholder="House number, street, area"
                                    aria-invalid={!!errors.address}
                                    aria-describedby={errors.address ? "address-error" : undefined}
                                    className="input-field"
                                />
                                <FieldError id="address-error" message={errors.address} />
                            </div>
                            <div>
                                <label id="landmark-label" htmlFor="landmark" className="mb-1.5 block text-sm font-medium text-gray-800">
                                    Closest landmark <span className="font-normal text-gray-500">(each has its own delivery fee)</span>
                                </label>
                                <Listbox
                                    id="landmark"
                                    aria-labelledby="landmark-label"
                                    options={(zones ?? []).map((z) => ({ value: z.name, label: z.name, hint: formatPrice(z.fee) }))}
                                    value={form.landmark}
                                    onChange={(value) => setField("landmark", value)}
                                    disabled={!zones?.length}
                                    invalid={!!errors.landmark}
                                    aria-describedby={errors.landmark ? "landmark-error" : undefined}
                                    placeholder={zones ? "Select the landmark closest to you" : "Loading delivery areas…"}
                                />
                                <FieldError id="landmark-error" message={errors.landmark ?? zonesError ?? undefined} />
                                {zones && zones.length === 0 && (
                                    <p className="mt-1.5 text-sm text-gray-600">Delivery areas haven&apos;t been set up yet. Please <Link href="/contact" className="underline">contact us</Link>.</p>
                                )}
                            </div>
                            <div>
                                <label htmlFor="phoneNumber" className="mb-1.5 block text-sm font-medium text-gray-800">Phone number</label>
                                <PhoneInput
                                    id="phoneNumber"
                                    value={form.phoneNumber}
                                    onChange={(value) => setField("phoneNumber", value)}
                                    invalid={!!errors.phoneNumber}
                                    aria-describedby={errors.phoneNumber ? "phoneNumber-error" : undefined}
                                />
                                <FieldError id="phoneNumber-error" message={errors.phoneNumber} />
                            </div>
                            <div>
                                <label htmlFor="notes" className="mb-1.5 block text-sm font-medium text-gray-800">Notes <span className="font-normal text-gray-500">(optional)</span></label>
                                <textarea
                                    id="notes"
                                    value={form.notes}
                                    onChange={(event) => setField("notes", event.target.value)}
                                    rows={3}
                                    maxLength={500}
                                    placeholder="Gate colour, best time to deliver…"
                                    className="input-field resize-none"
                                />
                            </div>
                        </div>
                    </section>

                    <section className="rounded-3xl bg-card p-6 ring-1 ring-gray-200 md:p-8" aria-labelledby="payment-heading">
                        <h2 id="payment-heading" className="text-lg font-semibold text-gray-900">2. Payment</h2>
                        {paystackEnabled === null ? (
                            <div className="mt-6 grid gap-3 sm:grid-cols-2"><Skeleton className="h-28" /><Skeleton className="h-28" /></div>
                        ) : (
                            <div role="radiogroup" aria-labelledby="payment-heading" className="mt-6 grid gap-3 sm:grid-cols-2">
                                {methods.map((option) => {
                                    const selected = paymentMethod === option.value;
                                    return (
                                        <label
                                            key={option.value}
                                            className={`flex gap-3 rounded-2xl p-4 ring-1 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-500 ${
                                                selected ? "bg-brand-50 ring-2 ring-volt-400" : "ring-gray-200 hover:ring-gray-400"
                                            }`}
                                        >
                                            <input
                                                type="radio"
                                                name="paymentMethod"
                                                value={option.value}
                                                checked={selected}
                                                onChange={() => setPaymentMethod(option.value)}
                                                className="sr-only"
                                            />
                                            <span className={selected ? "text-volt-400" : "text-gray-500"}>{option.icon}</span>
                                            <span>
                                                <span className="block font-semibold text-gray-900">{option.title}</span>
                                                <span className="mt-1 block text-sm text-gray-600">{option.text}</span>
                                            </span>
                                        </label>
                                    );
                                })}
                            </div>
                        )}
                        {paystackEnabled === false && (
                            <p className="mt-3 text-sm text-gray-500">Online payment is coming soon. For now, you pay when your order arrives.</p>
                        )}
                    </section>
                </div>

                <aside className="h-fit rounded-3xl bg-card p-6 ring-1 ring-gray-200 lg:sticky lg:top-32" aria-labelledby="summary-heading">
                    <h2 id="summary-heading" className="text-lg font-semibold text-gray-900">Your order</h2>
                    <ul className="mt-4 divide-y divide-gray-100">
                        {items.map((item) => (
                            <li key={item.productId} className="flex items-center gap-3 py-3">
                                <div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-gray-100">
                                    <ProductImage src={item.image} alt="" sizes="56px" />
                                </div>
                                <div className="flex-1 text-sm">
                                    <p className="font-medium text-gray-900">{item.name}</p>
                                    <p className="text-gray-500">Qty {item.quantity}</p>
                                </div>
                                <p className="text-sm font-semibold">{formatPrice(item.price * item.quantity)}</p>
                            </li>
                        ))}
                    </ul>
                    <dl className="mt-4 space-y-3 border-t border-gray-200 pt-4 text-sm">
                        <div className="flex justify-between"><dt className="text-gray-600">Subtotal</dt><dd className="font-semibold">{formatPrice(subtotal)}</dd></div>
                        <div className="flex justify-between"><dt className="text-gray-600">Delivery</dt><dd className="font-semibold">{zone ? formatPrice(zone.fee) : "Select a landmark"}</dd></div>
                        <div className="flex justify-between border-t border-gray-200 pt-3 text-base"><dt className="font-semibold">Total</dt><dd className="font-bold text-ink">{formatPrice(total)}</dd></div>
                    </dl>
                    <button type="submit" disabled={submitting || !zones?.length || paystackEnabled === null} aria-busy={submitting} className={buttonClasses({ size: "lg", className: "mt-6 w-full" })}>
                        <ButtonLabel loading={submitting} loadingText={paymentMethod === "paystack" ? "Starting payment…" : "Placing order…"}>
                            {paymentMethod === "paystack" && <HiOutlineLockClosed className="size-5" />}
                            {payLabel}
                        </ButtonLabel>
                    </button>
                    <p className="mt-3 text-center text-xs text-gray-500">
                        {paymentMethod === "paystack"
                            ? "You'll be taken to Paystack to pay securely. We never see your card details."
                            : "We'll contact you on your phone number to confirm your order."}
                    </p>
                </aside>
            </form>
        </div>
    );
}
