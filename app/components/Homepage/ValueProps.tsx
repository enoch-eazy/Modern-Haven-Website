import Link from "next/link";
import { HiOutlineChatBubbleLeftRight, HiOutlineClipboardDocumentCheck, HiOutlineTruck } from "react-icons/hi2";
import { sectionPadding } from "@/app/styles/styles";

/** Practical promises, kept to one slim line each so they don't compete with the hero and marquee. */
const items = [
    { icon: HiOutlineTruck, title: "Lagos delivery", text: "Fees shown upfront", href: "/shop" },
    { icon: HiOutlineClipboardDocumentCheck, title: "Track your orders", text: "Every status, online", href: "/orders" },
    { icon: HiOutlineChatBubbleLeftRight, title: "Real people", text: "Call or email us", href: "/contact" },
];

export default function ValueProps() {
    return (
        <section aria-label="Why shop with us" className="border-b border-gray-300/60">
            <ul className={`${sectionPadding} grid divide-y divide-gray-300/60 sm:grid-cols-3 sm:divide-x sm:divide-y-0`}>
                {items.map(({ icon: Icon, title, text, href }) => (
                    <li key={title}>
                        <Link
                            href={href}
                            className="group flex items-center gap-3 py-4 text-sm sm:justify-center sm:py-5"
                        >
                            <Icon className="size-5 shrink-0 text-brand-600" aria-hidden="true" />
                            <span className="font-semibold text-ink">{title}</span>
                            <span className="text-gray-500 transition-colors group-hover:text-ink">{text}</span>
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    );
}
