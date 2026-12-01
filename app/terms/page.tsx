import type { Metadata } from "next";
import Link from "next/link";
import { sectionEyebrow, sectionPadding } from "../styles/styles";

export const metadata: Metadata = { title: "Terms & Privacy" };

const UPDATED = "30 November 2026";

// Plain-language terms for a small shop. Keep claims modest and accurate: Modern Haven is not a
// registered company, so don't add legal entity names or promises the shop can't keep.
const sections: { title: string; body: React.ReactNode }[] = [
    {
        title: "Who we are",
        body: (
            <p>
                Modern Haven is a small, growing shop in Lagos selling gadgets and clothing. You can reach us any time through
                our <Link href="/contact">contact page</Link>.
            </p>
        ),
    },
    {
        title: "Your account",
        body: (
            <ul>
                <li>You need to be at least 13 to create an account.</li>
                <li>Give us accurate details, keep your password to yourself, and tell us straight away if you think someone else has used your account.</li>
                <li>We confirm your email address with a one-time code before your account can be used.</li>
            </ul>
        ),
    },
    {
        title: "Orders, payment and delivery",
        body: (
            <ul>
                <li>Placing an order is a request to buy. We contact you on the phone number you give us to confirm the order and arrange payment before anything is delivered.</li>
                <li>Prices and delivery fees are shown before you order. The delivery fee depends on the landmark closest to your address.</li>
                <li>If an item turns out to be unavailable, we&apos;ll tell you and you won&apos;t be charged for it.</li>
            </ul>
        ),
    },
    {
        title: "What we collect",
        body: (
            <ul>
                <li><strong>Account details:</strong> your name, email address, phone number, date of birth and gender.</li>
                <li><strong>Delivery details:</strong> your address and closest landmark, if you save them or place an order.</li>
                <li><strong>Orders:</strong> what you bought, when, and its status.</li>
                <li><strong>Your password</strong> is stored only as a one-way hash, so nobody at Modern Haven can read it.</li>
            </ul>
        ),
    },
    {
        title: "How we use it",
        body: (
            <ul>
                <li>To run your account, process and deliver your orders, and contact you about them.</li>
                <li>To send account emails, such as verification and password-reset codes.</li>
                <li>To send news about new arrivals and deals, only if you opted in. You can opt out at any time by contacting us.</li>
                <li>We don&apos;t sell your personal information.</li>
            </ul>
        ),
    },
    {
        title: "Your choices",
        body: (
            <p>
                You can ask us to see, correct or delete the information we hold about you by getting in touch through
                our <Link href="/contact">contact page</Link>. Deleting your account also removes your saved address.
            </p>
        ),
    },
    {
        title: "Changes",
        body: <p>We may update these terms as the shop grows. When we do, we&apos;ll change the date at the top of this page.</p>,
    },
];

export default function TermsPage() {
    return (
        <div className={sectionPadding}>
        <article className="mx-auto max-w-3xl py-16 md:py-24">
            <p className={sectionEyebrow}>Last updated {UPDATED}</p>
            <h1 className="mt-3 text-4xl font-bold tracking-tight text-ink md:text-5xl">Terms &amp; Privacy</h1>
            <p className="mt-4 text-lg text-gray-600">The short version: we use your details to run your account and deliver your orders, and nothing else without asking.</p>

            <div className="mt-12 space-y-10">
                {sections.map((section, i) => (
                    <section key={section.title} aria-labelledby={`terms-${i}`}>
                        <h2 id={`terms-${i}`} className="text-xl font-bold text-ink">{section.title}</h2>
                        <div className="mt-3 space-y-2 leading-relaxed text-gray-700 [&_a]:font-semibold [&_a]:text-brand-700 [&_a]:underline [&_a]:underline-offset-2 [&_li]:relative [&_li]:pl-5 [&_li]:before:absolute [&_li]:before:left-0 [&_li]:before:top-[0.65em] [&_li]:before:size-1.5 [&_li]:before:rounded-full [&_li]:before:bg-volt-400 [&_strong]:text-ink [&_ul]:space-y-2">
                            {section.body}
                        </div>
                    </section>
                ))}
            </div>
        </article>
        </div>
    );
}
