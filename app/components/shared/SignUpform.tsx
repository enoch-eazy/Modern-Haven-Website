"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ApiError, apiFetch, fieldErrors, type DeliveryZone } from "@/lib/api";
import { isStrongPassword } from "@/lib/passwordPolicy";
import { buttonClasses } from "@/app/ui/button";
import { ButtonLabel } from "@/app/ui/Spinner";
import DatePicker from "@/app/ui/DatePicker";
import Listbox from "@/app/ui/Listbox";
import PhoneInput, { isValidPhone } from "@/app/ui/PhoneInput";
import AuthShell from "./AuthShell";
import PasswordInput from "./PasswordInput";
import { PasswordMatch, PasswordStrength } from "./PasswordStrength";
import { safeCallbackUrl } from "./LoginForm";

const MIN_AGE = 13;

const EMPTY = {
    firstName: "",
    lastName: "",
    email: "",
    phoneNumber: "",
    dateOfBirth: "",
    gender: "",
    address: "",
    landmark: "",
    password: "",
    confirmPassword: "",
};
type TextField = keyof typeof EMPTY;
type Field = TextField | "acceptTerms";

const GENDERS = [
    { value: "female", label: "Female" },
    { value: "male", label: "Male" },
    { value: "prefer_not_to_say", label: "Prefer not to say" },
];

/** Latest allowed birth date (YYYY-MM-DD) for someone who is exactly MIN_AGE today. */
function maxBirthDate() {
    const now = new Date();
    return new Date(Date.UTC(now.getFullYear() - MIN_AGE, now.getMonth(), now.getDate())).toISOString().slice(0, 10);
}

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
    return (
        <fieldset className="min-w-0 border-t border-gray-200 pt-6 first-of-type:border-t-0 first-of-type:pt-0">
            <legend className="contents">
                <span className="block font-mono text-[0.7rem] font-medium uppercase tracking-[0.2em] text-gray-500">{title}</span>
            </legend>
            {hint && <p className="mt-1 text-sm text-gray-500">{hint}</p>}
            <div className="mt-4 space-y-5">{children}</div>
        </fieldset>
    );
}

export default function SignUpForm() {
    const router = useRouter();
    const callbackUrl = safeCallbackUrl(useSearchParams().get("callbackUrl"));
    const [form, setForm] = useState(EMPTY);
    const [acceptTerms, setAcceptTerms] = useState(false);
    const [marketingOptIn, setMarketingOptIn] = useState(false);
    const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
    const [formError, setFormError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [zones, setZones] = useState<DeliveryZone[] | null>(null);

    useEffect(() => {
        apiFetch<{ zones: DeliveryZone[] }>("/api/delivery-zones")
            .then(({ zones }) => setZones(zones))
            .catch(() => setZones([]));
    }, []);

    const setField = (name: TextField, value: string) => {
        setForm((current) => ({ ...current, [name]: value }));
        setErrors((current) => ({ ...current, [name]: undefined }));
        setFormError(null);
    };
    const update = (event: React.ChangeEvent<HTMLInputElement>) => setField(event.target.name as TextField, event.target.value);

    const passwordContext = { firstName: form.firstName, lastName: form.lastName, email: form.email };

    const validate = () => {
        const next: Partial<Record<Field, string>> = {};
        if (!form.firstName.trim()) next.firstName = "First name is required";
        if (!form.lastName.trim()) next.lastName = "Last name is required";
        if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = "Enter a valid email address";
        if (!form.phoneNumber) next.phoneNumber = "Enter your phone number";
        else if (!isValidPhone(form.phoneNumber)) next.phoneNumber = "That number doesn't look right for the selected country";
        if (!form.dateOfBirth) next.dateOfBirth = "Enter your date of birth";
        else if (form.dateOfBirth > maxBirthDate()) next.dateOfBirth = `You must be at least ${MIN_AGE} to create an account`;
        if (!form.gender) next.gender = "Choose an option";
        if (form.address.trim() && form.address.trim().length < 5) next.address = "Enter your full delivery address";
        if (form.address.trim() && !form.landmark) next.landmark = "Choose the closest landmark";
        if (form.landmark && !form.address.trim()) next.address = "Add the address for this landmark";
        if (!isStrongPassword(form.password, passwordContext)) next.password = "Your password doesn't meet all the requirements below";
        if (!form.confirmPassword) next.confirmPassword = "Confirm your password";
        else if (form.confirmPassword !== form.password) next.confirmPassword = "Passwords don't match";
        if (!acceptTerms) next.acceptTerms = "You need to accept the terms to continue";
        setErrors(next);

        const first = Object.keys(next)[0];
        if (first) document.getElementById(first)?.focus();
        return !first;
    };

    const submit = async (event: React.FormEvent) => {
        event.preventDefault();
        if (!validate()) return;
        setLoading(true);
        try {
            const { email } = await apiFetch<{ email: string }>("/api/auth/register", {
                method: "POST",
                body: JSON.stringify({
                    firstName: form.firstName.trim(),
                    lastName: form.lastName.trim(),
                    email: form.email.trim(),
                    phoneNumber: form.phoneNumber,
                    dateOfBirth: form.dateOfBirth,
                    gender: form.gender,
                    address: form.address.trim() || undefined,
                    landmark: form.landmark || undefined,
                    password: form.password,
                    confirmPassword: form.confirmPassword,
                    acceptTerms,
                    marketingOptIn,
                }),
            });
            toast.success("Account created. Check your email for a verification code.");
            const query = new URLSearchParams({ email });
            if (callbackUrl !== "/") query.set("callbackUrl", callbackUrl);
            router.push(`/verify-email?${query}`);
        } catch (error) {
            const fields = fieldErrors(error);
            setErrors(fields);
            setFormError(
                error instanceof ApiError && error.status === 409
                    ? "An account with that email already exists. Log in instead, or reset your password."
                    : Object.keys(fields).length
                      ? "Please fix the highlighted fields."
                      : error instanceof Error
                        ? error.message
                        : "We couldn't create your account",
            );
            setLoading(false);
        }
    };

    const error = (name: Field) =>
        errors[name] && (
            <p id={`${name}-error`} className="mt-1.5 text-sm text-red-600">
                {errors[name]}
            </p>
        );

    const field = (name: TextField, label: React.ReactNode, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
        <div>
            <label htmlFor={name} className="mb-1.5 block text-sm font-medium text-gray-800">{label}</label>
            <input
                id={name}
                name={name}
                value={form[name]}
                onChange={update}
                aria-invalid={!!errors[name]}
                aria-describedby={errors[name] ? `${name}-error` : undefined}
                className="input-field"
                {...props}
            />
            {error(name)}
        </div>
    );

    const optional = <span className="font-normal text-gray-500">(optional)</span>;
    const loginHref = callbackUrl === "/" ? "/login" : `/login?callbackUrl=${encodeURIComponent(callbackUrl)}`;

    return (
        <AuthShell
            title="Create your account"
            subtitle={<>Already have one? <Link href={loginHref} className="font-semibold text-brand-700 hover:underline">Log in</Link></>}
        >
            <form onSubmit={submit} noValidate className="space-y-6">
                {formError && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">{formError}</p>}

                <Section title="About you">
                    <div className="grid gap-5 sm:grid-cols-2">
                        {field("firstName", "First name", { autoComplete: "given-name" })}
                        {field("lastName", "Last name", { autoComplete: "family-name" })}
                    </div>
                    {field("email", "Email address", { type: "email", autoComplete: "email", placeholder: "you@example.com" })}
                    <div>
                        <label htmlFor="phoneNumber" className="mb-1.5 block text-sm font-medium text-gray-800">Phone number</label>
                        <PhoneInput
                            id="phoneNumber"
                            value={form.phoneNumber}
                            onChange={(value) => setField("phoneNumber", value)}
                            invalid={!!errors.phoneNumber}
                            aria-describedby={errors.phoneNumber ? "phoneNumber-error" : undefined}
                        />
                        {error("phoneNumber")}
                    </div>
                    <div>
                        <label htmlFor="dateOfBirth" className="mb-1.5 block text-sm font-medium text-gray-800">Date of birth</label>
                        <DatePicker
                            id="dateOfBirth"
                            value={form.dateOfBirth}
                            onChange={(value) => setField("dateOfBirth", value)}
                            min="1900-01-01"
                            max={maxBirthDate()}
                            placeholder="Pick your birthday"
                            invalid={!!errors.dateOfBirth}
                            aria-describedby={errors.dateOfBirth ? "dateOfBirth-error" : undefined}
                        />
                        {error("dateOfBirth")}
                    </div>
                    <div role="radiogroup" aria-labelledby="gender-label" aria-describedby={errors.gender ? "gender-error" : undefined}>
                        <p id="gender-label" className="mb-1.5 text-sm font-medium text-gray-800">Gender</p>
                        <div className="grid grid-cols-3 gap-2">
                            {GENDERS.map((option, i) => (
                                <label
                                    key={option.value}
                                    className={`flex h-11 cursor-pointer items-center justify-center rounded-xl px-2 text-center text-sm font-medium ring-1 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-500 ${
                                        form.gender === option.value ? "bg-ink text-surface ring-ink" : "bg-card text-gray-700 ring-gray-300 hover:ring-gray-400"
                                    }`}
                                >
                                    <input
                                        type="radio"
                                        id={i === 0 ? "gender" : undefined}
                                        name="gender"
                                        value={option.value}
                                        checked={form.gender === option.value}
                                        onChange={update}
                                        className="sr-only"
                                    />
                                    {option.label}
                                </label>
                            ))}
                        </div>
                        {error("gender")}
                    </div>
                </Section>

                <Section title="Delivery address" hint="Optional. We'll fill it in for you at checkout.">
                    {field("address", <>Street address {optional}</>, { autoComplete: "street-address", placeholder: "House number, street, area" })}
                    <div>
                        <label id="landmark-label" htmlFor="landmark" className="mb-1.5 block text-sm font-medium text-gray-800">Closest landmark {optional}</label>
                        <Listbox
                            id="landmark"
                            aria-labelledby="landmark-label"
                            options={[
                                // Optional field, so it can be cleared again once chosen.
                                ...(form.landmark ? [{ value: "", label: "No landmark" }] : []),
                                ...(zones ?? []).map((zone) => ({ value: zone.name, label: zone.name })),
                            ]}
                            value={form.landmark}
                            onChange={(value) => setField("landmark", value)}
                            disabled={!zones?.length}
                            invalid={!!errors.landmark}
                            aria-describedby={errors.landmark ? "landmark-error" : undefined}
                            placeholder={zones === null ? "Loading delivery areas…" : zones.length ? "Choose a landmark" : "Delivery areas unavailable right now"}
                        />
                        {error("landmark")}
                    </div>
                </Section>

                <Section title="Security">
                    <div>
                        <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-gray-800">Password</label>
                        <PasswordInput
                            id="password"
                            name="password"
                            value={form.password}
                            onChange={update}
                            autoComplete="new-password"
                            aria-invalid={!!errors.password}
                            aria-describedby={`password-rules${errors.password ? " password-error" : ""}`}
                        />
                        {error("password")}
                        <PasswordStrength id="password-rules" password={form.password} context={passwordContext} />
                    </div>
                    <div>
                        <label htmlFor="confirmPassword" className="mb-1.5 block text-sm font-medium text-gray-800">Confirm password</label>
                        <PasswordInput
                            id="confirmPassword"
                            name="confirmPassword"
                            value={form.confirmPassword}
                            onChange={update}
                            autoComplete="new-password"
                            aria-invalid={!!errors.confirmPassword}
                            aria-describedby={errors.confirmPassword ? "confirmPassword-error" : undefined}
                        />
                        {errors.confirmPassword ? error("confirmPassword") : <PasswordMatch password={form.password} confirm={form.confirmPassword} />}
                    </div>
                </Section>

                <div className="space-y-3 border-t border-gray-200 pt-6">
                    <label className="flex items-start gap-3 text-sm text-gray-700">
                        <input
                            id="acceptTerms"
                            type="checkbox"
                            checked={acceptTerms}
                            onChange={(event) => {
                                setAcceptTerms(event.target.checked);
                                setErrors((current) => ({ ...current, acceptTerms: undefined }));
                            }}
                            aria-invalid={!!errors.acceptTerms}
                            aria-describedby={errors.acceptTerms ? "acceptTerms-error" : undefined}
                            className="mt-0.5 size-4 shrink-0 accent-[var(--color-volt-400)]"
                        />
                        <span>
                            I agree to the{" "}
                            <Link href="/terms" target="_blank" className="font-semibold text-brand-700 underline underline-offset-2">
                                Terms &amp; Privacy Policy
                            </Link>
                        </span>
                    </label>
                    {error("acceptTerms")}
                    <label className="flex items-start gap-3 text-sm text-gray-700">
                        <input
                            type="checkbox"
                            checked={marketingOptIn}
                            onChange={(event) => setMarketingOptIn(event.target.checked)}
                            className="mt-0.5 size-4 shrink-0 accent-[var(--color-volt-400)]"
                        />
                        <span>Email me about new arrivals and deals. You can unsubscribe any time.</span>
                    </label>
                </div>

                <button type="submit" disabled={loading} aria-busy={loading} className={buttonClasses({ size: "lg", className: "w-full" })}>
                    <ButtonLabel loading={loading} loadingText="Creating your account…">Create account</ButtonLabel>
                </button>
                <p className="text-center text-sm text-gray-500">We&apos;ll email you a 6-digit code to confirm your address.</p>
            </form>
        </AuthShell>
    );
}
