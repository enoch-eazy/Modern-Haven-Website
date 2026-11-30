import { ImageHomeCarousel } from "@/app/components/models/ImagesList";
import HeroSection from "../shared/HeroSection";

export default function HeroSectionHome() {
    return (
        <HeroSection
            eyebrow="Gadgets · Fashion · Family"
            plaintitle="Tech that performs."
            highlightedtitle="Style that speaks."
            description="Consoles, smartwatches and audio alongside everyday fashion for men, women and kids. Everything the modern family needs, in one cart."
            image={ImageHomeCarousel}
            primaryCta={{ label: "Shop all products", href: "/shop" }}
            secondaryCta={{ label: "Browse gadgets", href: "/shop?category=gadgets" }}
        />
    );
}
