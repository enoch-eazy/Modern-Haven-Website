import Link from "next/link";
import Logo from "@/app/ui/Logo";
import { buttonClasses } from "@/app/ui/button";
import { sectionPadding } from "@/app/styles/styles";
import { Contact, FooterHelpLinks, FooterShopLinks, Socials } from "@/app/utils";

function LinkColumn({ title, links }: { title: string; links: { name: string; link: string }[] }) {
    return (
        <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-volt-400">{title}</h2>
            <ul className="mt-4 space-y-3 text-sm">
                {links.map((item) => (
                    <li key={item.link}>
                        <Link href={item.link} className="text-white/75 transition-colors hover:text-white">
                            {item.name}
                        </Link>
                    </li>
                ))}
            </ul>
        </div>
    );
}

export default function Footer() {
    return (
        <footer className="relative isolate overflow-hidden bg-brand-950 text-white">
            <div className="absolute inset-0 -z-10 bg-tech-grid opacity-50 [mask-image:linear-gradient(to_bottom,black,transparent)]" aria-hidden="true" />
            <div className="pointer-events-none absolute -right-40 -top-40 -z-10 size-[30rem] rounded-full bg-brand-600/25 blur-3xl" aria-hidden="true" />

            <div className={`${sectionPadding} pt-14`}>
                <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-white/5 p-6 ring-1 ring-white/10 backdrop-blur md:flex-row md:items-center md:p-8">
                    <div>
                        <p className="font-display text-2xl font-bold md:text-3xl">
                            Join the <span className="text-gradient">Haven</span>.
                        </p>
                        <p className="mt-1 text-sm text-white/65">Create an account to check out faster and track every order.</p>
                    </div>
                    <div className="flex flex-wrap gap-3">
                        <Link href="/signup" className={buttonClasses({ variant: "accent" })}>Create account</Link>
                        <Link href="/shop" className={buttonClasses({ variant: "light", className: "bg-white/10 text-white ring-1 ring-white/20 hover:bg-white/20" })}>Start shopping</Link>
                    </div>
                </div>
            </div>

            <div className={`${sectionPadding} grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr]`}>
                <div className="sm:col-span-2 lg:col-span-1">
                    <Link href="/" aria-label="Modern Haven home" className="inline-block">
                        <Logo tone="light" />
                    </Link>
                    <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/70">
                        Gadgets and clothing for the whole family, from consoles and watches to everyday fashion for men,
                        women, and kids. All in one cart.
                    </p>
                    <ul className="mt-6 flex gap-3">
                        {Socials.map((social) => (
                            <li key={social.name}>
                                <Link
                                    href={social.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={social.name}
                                    className="grid size-10 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-volt-400 hover:text-brand-950"
                                >
                                    {social.icons}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>

                <LinkColumn title="Shop" links={FooterShopLinks} />
                <LinkColumn title="Help" links={FooterHelpLinks} />

                <div>
                    <h2 className="text-sm font-semibold uppercase tracking-wider text-volt-400">Get in touch</h2>
                    <ul className="mt-4 space-y-3 text-sm">
                        {Contact.map((item) => (
                            <li key={item.href}>
                                <Link
                                    href={item.href}
                                    target={item.href.startsWith("http") ? "_blank" : undefined}
                                    rel="noopener noreferrer"
                                    className="flex items-start gap-3 text-white/75 transition-colors hover:text-white"
                                >
                                    <span className="mt-0.5 shrink-0">{item.icons}</span>
                                    {item.name}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
            <div className="border-t border-white/10">
                <p className={`${sectionPadding} py-6 text-center text-xs text-white/50`}>
                    &copy; {new Date().getFullYear()} Modern Haven. Made in Lagos.
                </p>
            </div>
        </footer>
    );
}
