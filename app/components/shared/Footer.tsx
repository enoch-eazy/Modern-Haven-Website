import Link from "next/link";
import Logo from "@/app/ui/Logo";
import { sectionPadding } from "@/app/styles/styles";
import { Contact, FooterHelpLinks, FooterShopLinks, Socials } from "@/app/utils";
import NewsletterForm from "./NewsletterForm";

function ColumnTitle({ children }: { children: React.ReactNode }) {
    return <h2 className="font-mono text-[0.7rem] font-medium uppercase tracking-[0.2em] text-white/45">{children}</h2>;
}

function LinkColumn({ title, links }: { title: string; links: { name: string; link: string }[] }) {
    return (
        <div>
            <ColumnTitle>{title}</ColumnTitle>
            <ul className="mt-5 space-y-3 text-[0.95rem]">
                {links.map((item) => (
                    <li key={item.link}>
                        <Link href={item.link} className="text-white/80 transition-colors hover:text-volt-400">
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
        <footer className="overflow-hidden bg-brand-950 text-white">
            <div className={`${sectionPadding} grid gap-12 pt-20 pb-14 md:grid-cols-12 md:gap-8`}>
                <div className="md:col-span-5 lg:col-span-4">
                    <Link href="/" aria-label="Modern Haven home" className="inline-block">
                        <Logo tone="light" />
                    </Link>
                    <p className="mt-6 max-w-xs text-[0.95rem] leading-relaxed text-white/60">
                        Gadgets, clothing, perfumes, jewelry and makeup for the whole family. Consoles and watches next to
                        everyday fashion and beauty, all in one cart.
                    </p>
                    <ul className="mt-8 flex gap-2">
                        {Socials.map((social) => (
                            <li key={social.name}>
                                <Link
                                    href={social.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={social.name}
                                    className="grid size-10 place-items-center rounded-full border border-white/15 text-white/80 transition-colors hover:border-volt-400 hover:bg-volt-400 hover:text-white"
                                >
                                    {social.icons}
                                </Link>
                            </li>
                        ))}
                    </ul>
                    <NewsletterForm />
                </div>

                <div className="grid grid-cols-2 gap-10 sm:grid-cols-[1fr_1fr_1.6fr] md:col-span-7 lg:col-span-7 lg:col-start-6">
                    <LinkColumn title="Shop" links={FooterShopLinks} />
                    <LinkColumn title="Help" links={FooterHelpLinks} />
                    <div className="col-span-2 sm:col-span-1">
                        <ColumnTitle>Get in touch</ColumnTitle>
                        <ul className="mt-5 space-y-4 text-[0.95rem]">
                            {Contact.map((item) => (
                                <li key={item.href}>
                                    <Link
                                        href={item.href}
                                        target={item.href.startsWith("http") ? "_blank" : undefined}
                                        rel="noopener noreferrer"
                                        className="flex items-start gap-3 text-white/80 transition-colors hover:text-volt-400"
                                    >
                                        <span className="mt-0.5 shrink-0 text-white/45">{item.icons}</span>
                                        <span className="min-w-0">{item.name}</span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>

            {/* Oversized wordmark: the footer's visual anchor. Decorative, so hidden from screen readers. */}
            <div className={sectionPadding} aria-hidden="true">
                <p className="select-none whitespace-nowrap font-display text-[14.5vw] leading-[0.8] font-bold tracking-[-0.05em] text-white/[0.07] xl:text-[12rem]">
                    Modern<span className="text-volt-400">Haven</span>
                </p>
            </div>

            <div className="border-t border-white/10">
                <div className={`${sectionPadding} flex flex-col gap-3 py-6 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between`}>
                    <p>&copy; {new Date().getFullYear()} Modern Haven. Made in Lagos.</p>
                    <a href="#" className="inline-flex items-center gap-1.5 transition-colors hover:text-white">
                        Back to top <span aria-hidden="true">&uarr;</span>
                    </a>
                </div>
            </div>
        </footer>
    );
}
