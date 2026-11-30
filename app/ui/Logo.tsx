import { useId } from "react";

/**
 * Modern Haven mark: a volt roofline (the "haven") over an "M" (the "modern"), with a small
 * power-LED dot for the gadget side. `tone` picks the wordmark colour for light or dark backgrounds.
 */
export function LogoMark({ className = "size-9" }: { className?: string }) {
    const id = useId();
    return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
            <defs>
                <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#6c4dff" />
                    <stop offset="1" stopColor="#241a5c" />
                </linearGradient>
            </defs>
            <rect width="40" height="40" rx="11" fill={`url(#${id}-bg)`} />
            <path d="M12.5 13.2 20 7.8l7.5 5.4" fill="none" stroke="#d4ff3f" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M11 30.5V17.6l9 6.6 9-6.6v12.9" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="20" cy="31" r="1.7" fill="#d4ff3f" />
        </svg>
    );
}

export default function Logo({ tone = "dark", className = "" }: { tone?: "dark" | "light"; className?: string }) {
    return (
        <span className={`inline-flex items-center gap-2.5 ${className}`}>
            <LogoMark className="size-9 shrink-0" />
            <span className={`font-display text-[1.15rem] font-bold leading-none tracking-tight ${tone === "light" ? "text-white" : "text-brand-950"}`}>
                Modern<span className={tone === "light" ? "text-volt-400" : "text-brand-600"}>Haven</span>
            </span>
        </span>
    );
}
