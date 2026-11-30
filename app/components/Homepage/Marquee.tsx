import Link from "next/link";

const items = [
    { label: "Consoles", href: "/shop?category=gadgets" },
    { label: "Sneakers", href: "/shop?subcategory=shoes" },
    { label: "Smartwatches", href: "/shop?subcategory=watches" },
    { label: "Streetwear", href: "/shop?category=clothing" },
    { label: "Headphones", href: "/shop?q=headphones" },
    { label: "Dresses", href: "/shop?subcategory=dresses" },
    { label: "Controllers", href: "/shop?q=controller" },
    { label: "Hoodies", href: "/shop?subcategory=hoodies" },
    { label: "Fitness gear", href: "/shop?subcategory=fitness" },
    { label: "Handbags", href: "/shop?subcategory=handbags" },
];

/** An endless strip of categories. The list is rendered twice so the loop is seamless. */
export default function Marquee() {
    return (
        <section aria-label="Popular categories" className="group relative overflow-hidden border-y border-white/10 bg-brand-950 py-4 text-white">
            <div className="flex w-max animate-marquee group-hover:[animation-play-state:paused]">
                {[0, 1].map((copy) => (
                    <ul key={copy} className="flex shrink-0 items-center" aria-hidden={copy === 1}>
                        {items.map((item) => (
                            <li key={item.label} className="flex items-center">
                                <Link
                                    href={item.href}
                                    tabIndex={copy === 1 ? -1 : undefined}
                                    className="px-6 font-display text-lg font-semibold uppercase tracking-wide text-white/85 transition-colors hover:text-volt-400 md:text-xl"
                                >
                                    {item.label}
                                </Link>
                                <span className="text-volt-400" aria-hidden="true">✦</span>
                            </li>
                        ))}
                    </ul>
                ))}
            </div>
        </section>
    );
}
