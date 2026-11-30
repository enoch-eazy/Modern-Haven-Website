import Image from "next/image";
import images from "@/public/images";
import Button from "@/app/ui/button";
import Reveal from "@/app/ui/Reveal";
import { sectionPadding } from "@/app/styles/styles";

export default function HeroBanner() {
    return (
        <section className={`${sectionPadding} py-16 md:py-24`}>
            <Reveal>
                <div className="relative isolate grid items-center gap-10 overflow-hidden rounded-[2rem] bg-brand-950 px-6 py-12 md:grid-cols-[1.2fr_1fr] md:px-14 md:py-16">
                    <div className="absolute inset-0 -z-10 bg-tech-grid opacity-60" aria-hidden="true" />
                    <div className="pointer-events-none absolute -right-20 -top-24 -z-10 size-80 animate-glow rounded-full bg-brand-500/40 blur-3xl" aria-hidden="true" />
                    <div className="pointer-events-none absolute -bottom-28 left-10 -z-10 size-72 rounded-full bg-volt-400/15 blur-3xl" aria-hidden="true" />

                    <div className="text-center text-white md:text-left">
                        <h2 className="text-3xl font-bold md:text-5xl">
                            Have a question? <span className="text-gradient">We&apos;re here.</span>
                        </h2>
                        <p className="mx-auto mt-4 max-w-md text-sm text-white/70 md:mx-0 md:text-base">
                            Ask us about a product, an order, or delivery to your area. Whether it&apos;s a new console or a new
                            outfit, we&apos;ll help you pick the right one.
                        </p>
                        <Button link="/contact" variant="accent" size="lg" className="mt-8">
                            Make an enquiry
                        </Button>
                    </div>

                    <div className="relative hidden h-72 md:block">
                        <div className="absolute right-24 top-0 h-60 w-44 rotate-[-8deg] overflow-hidden rounded-3xl shadow-2xl ring-1 ring-white/10 transition-transform duration-700 hover:rotate-[-4deg]">
                            <Image src={images.catHeadphones} alt="" fill sizes="200px" placeholder="blur" className="object-cover" />
                        </div>
                        <div className="absolute right-0 top-10 h-60 w-44 rotate-[7deg] animate-float overflow-hidden rounded-3xl shadow-2xl ring-1 ring-white/10">
                            <Image src={images.catSneakersBrown} alt="" fill sizes="200px" placeholder="blur" className="object-cover" />
                        </div>
                    </div>
                </div>
            </Reveal>
        </section>
    );
}
