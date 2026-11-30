"use client";

import { useEffect, useRef, useState } from "react";

interface RevealProps {
    children: React.ReactNode;
    className?: string;
    /** Delay in ms, for staggering siblings. */
    delay?: number;
    as?: "div" | "li" | "section";
}

/**
 * Fades and lifts its children in the first time they scroll into view.
 * Content is visible before hydration and for users who prefer reduced motion.
 */
export default function Reveal({ children, className = "", delay = 0, as: Tag = "div" }: RevealProps) {
    const ref = useRef<HTMLElement>(null);
    // "idle" = no JS yet (render visible), "hidden" = waiting to enter, "shown" = animated in.
    const [state, setState] = useState<"idle" | "hidden" | "shown">("idle");

    useEffect(() => {
        const el = ref.current;
        if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        // Already on screen at load: don't hide it again.
        if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return;
        setState("hidden");
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setState("shown");
                    observer.disconnect();
                }
            },
            { rootMargin: "0px 0px -10% 0px" },
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    return (
        <Tag
            ref={ref as React.Ref<never>}
            style={{ transitionDelay: state === "shown" ? `${delay}ms` : undefined }}
            className={`transition-[opacity,transform,filter] duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
                state === "hidden" ? "translate-y-8 opacity-0 blur-[4px]" : "translate-y-0 opacity-100 blur-0"
            } ${className}`}
        >
            {children}
        </Tag>
    );
}
