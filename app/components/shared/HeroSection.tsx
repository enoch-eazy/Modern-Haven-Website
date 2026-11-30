"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { HiChevronLeft, HiChevronRight } from "react-icons/hi2";
import type { ImageCarouselProps } from "@/app/components/models/ImagesList";
import Button from "@/app/ui/button";
import { sectionPadding } from "@/app/styles/styles";

interface Cta {
    label: string;
    href: string;
}

interface HeroSectionProps {
    eyebrow?: string;
    plaintitle?: string;
    highlightedtitle?: string;
    description?: string;
    image: ImageCarouselProps[];
    primaryCta?: Cta;
    secondaryCta?: Cta;
}

const SLIDE_MS = 6000;

const HeroSection: React.FC<HeroSectionProps> = ({
    eyebrow,
    plaintitle,
    highlightedtitle,
    description,
    image,
    primaryCta = { label: "Shop now", href: "/shop" },
    secondaryCta,
}) => {
    const [current, setCurrent] = useState(0);
    // Autoplay only stops while the tab is hidden or a keyboard user is inside the carousel,
    // so it never looks "stuck" just because the mouse is resting over it.
    const [paused, setPaused] = useState(false);
    const [reducedMotion, setReducedMotion] = useState(false);
    const touchX = useRef<number | null>(null);
    const count = image.length;

    const go = useCallback((index: number) => setCurrent(((index % count) + count) % count), [count]);

    useEffect(() => {
        setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
        const onVisibility = () => setPaused(document.hidden);
        document.addEventListener("visibilitychange", onVisibility);
        return () => document.removeEventListener("visibilitychange", onVisibility);
    }, []);

    useEffect(() => {
        if (paused || reducedMotion || count < 2) return;
        const timer = setTimeout(() => go(current + 1), SLIDE_MS);
        return () => clearTimeout(timer);
    }, [current, paused, reducedMotion, count, go]);

    const slide = image[current];

    return (
        <section
            className="relative isolate h-[88svh] min-h-[560px] max-h-[780px] overflow-hidden bg-brand-950"
            aria-roledescription="carousel"
            aria-label="Featured"
            onFocusCapture={(e) => e.target instanceof HTMLElement && e.target.matches(":focus-visible") && setPaused(true)}
            onBlurCapture={() => setPaused(false)}
            onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
            onTouchEnd={(e) => {
                if (touchX.current === null) return;
                const dx = e.changedTouches[0].clientX - touchX.current;
                if (Math.abs(dx) > 50) go(current + (dx < 0 ? 1 : -1));
                touchX.current = null;
            }}
        >
            {image.map((item, index) => {
                const active = index === current;
                return (
                    <div
                        key={item.id}
                        aria-hidden={!active}
                        className={`absolute inset-0 -z-20 transition-opacity duration-[1400ms] ease-out ${active ? "opacity-100" : "opacity-0"}`}
                    >
                        <Image
                            // Re-keying restarts the Ken Burns zoom each time a slide becomes active.
                            key={active ? `${item.id}-on-${current}` : `${item.id}-off`}
                            src={item.image}
                            alt={item.alt}
                            fill
                            priority={index === 0}
                            sizes="100vw"
                            placeholder="blur"
                            style={{ objectPosition: item.position ?? "center" }}
                            className={`object-cover ${active && !reducedMotion ? "animate-ken-burns" : ""}`}
                        />
                    </div>
                );
            })}

            {/* Legibility + mood: ink gradient from the left, a soft violet glow, and a faint tech grid. */}
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-brand-950/95 via-brand-950/70 to-brand-950/10" />
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-brand-950/80 via-transparent to-transparent" />
            <div className="absolute inset-0 -z-10 bg-tech-grid opacity-40 [mask-image:linear-gradient(to_right,black,transparent_70%)]" />
            <div className="pointer-events-none absolute -left-32 top-1/4 -z-10 size-[28rem] animate-glow rounded-full bg-brand-500/30 blur-3xl" aria-hidden="true" />

            <div className={`${sectionPadding} flex h-full flex-col justify-center pb-16`}>
                <div className="max-w-2xl text-white">
                    {eyebrow && (
                        <p className="mb-5 inline-flex animate-rise items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-white ring-1 ring-white/20 backdrop-blur">
                            <span className="size-1.5 rounded-full bg-volt-400 shadow-[0_0_10px_2px] shadow-volt-400/70" />
                            {eyebrow}
                        </p>
                    )}
                    <h1 className="animate-rise text-[2.6rem] font-bold leading-[1.02] sm:text-6xl md:text-7xl" style={{ animationDelay: "80ms" }}>
                        {plaintitle} <span className="text-gradient">{highlightedtitle}</span>
                    </h1>
                    {description && (
                        <p className="mt-6 max-w-lg animate-rise text-base text-white/75 md:text-lg" style={{ animationDelay: "160ms" }}>
                            {description}
                        </p>
                    )}
                    <div className="mt-9 flex animate-rise flex-wrap gap-3" style={{ animationDelay: "240ms" }}>
                        <Button link={primaryCta.href} variant="accent" size="lg">
                            {primaryCta.label}
                        </Button>
                        {secondaryCta && (
                            <Button link={secondaryCta.href} variant="light" size="lg" className="bg-white/10 text-white ring-1 ring-white/25 backdrop-blur hover:bg-white/20">
                                {secondaryCta.label}
                            </Button>
                        )}
                    </div>
                </div>
            </div>

            {count > 1 && (
                <div className={`${sectionPadding} absolute inset-x-0 bottom-6 flex items-end justify-between gap-6`}>
                    <div className="flex min-w-0 flex-1 items-center gap-2" role="group" aria-label="Choose slide">
                        {image.map((item, index) => (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => go(index)}
                                aria-label={`Show slide ${index + 1}: ${item.alt}`}
                                aria-current={index === current}
                                className="group relative h-6 w-10 shrink-0 sm:w-14"
                            >
                                <span className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 overflow-hidden rounded-full bg-white/25 transition-colors group-hover:bg-white/45">
                                    {index === current && (
                                        <span
                                            key={`p-${current}`}
                                            className={`absolute inset-0 origin-left rounded-full bg-volt-400 ${paused || reducedMotion ? "" : "animate-progress"}`}
                                            style={{ animationDuration: `${SLIDE_MS}ms` }}
                                        />
                                    )}
                                </span>
                            </button>
                        ))}
                        <span className="ml-2 hidden truncate font-mono text-xs text-white/60 md:inline" aria-live="polite">
                            {String(current + 1).padStart(2, "0")} / {String(count).padStart(2, "0")} · {slide.alt}
                        </span>
                    </div>
                    <div className="flex shrink-0 gap-2">
                        <button type="button" onClick={() => go(current - 1)} aria-label="Previous slide" className="grid size-11 place-items-center rounded-full bg-white/10 text-white ring-1 ring-white/20 backdrop-blur transition hover:bg-white hover:text-brand-950">
                            <HiChevronLeft className="size-5" />
                        </button>
                        <button type="button" onClick={() => go(current + 1)} aria-label="Next slide" className="grid size-11 place-items-center rounded-full bg-white/10 text-white ring-1 ring-white/20 backdrop-blur transition hover:bg-white hover:text-brand-950">
                            <HiChevronRight className="size-5" />
                        </button>
                    </div>
                </div>
            )}
        </section>
    );
};

export default HeroSection;
