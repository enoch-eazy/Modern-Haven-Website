import Image from "next/image";
import type { AboutProps } from "@/app/components/models/About";
import { LogoMark } from "@/app/ui/Logo";
import Reveal from "@/app/ui/Reveal";
import { sectionEyebrow, sectionPadding, sectionTitle } from "@/app/styles/styles";

export default function AboutCard({ sectionTitle: title, image, paragraph1, paragraph2, order }: AboutProps) {
    return (
        <section className={`${sectionPadding} py-20 md:py-28`}>
            <div className="grid items-center gap-12 md:grid-cols-2 md:gap-16">
                <Reveal className={`relative ${order === "right" ? "md:order-2" : ""}`}>
                    <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] md:aspect-[5/6]">
                        <Image src={image} alt="" fill sizes="(min-width: 768px) 50vw, 100vw" placeholder="blur" className="object-cover object-top" />
                    </div>
                    <div className="absolute -bottom-5 left-5 flex animate-float items-center gap-3 rounded-2xl bg-white/90 py-3 pl-3 pr-5 shadow-xl ring-1 ring-black/5 backdrop-blur md:-left-6">
                        <LogoMark className="size-10" />
                        <div>
                            <p className="text-sm font-bold text-brand-950">Modern Haven</p>
                            <p className="text-xs text-gray-500">Gadgets · Fashion · Family</p>
                        </div>
                    </div>
                </Reveal>
                <Reveal delay={120}>
                    <p className={sectionEyebrow}>Our story</p>
                    <h2 className={`${sectionTitle} mt-3`}>{title}</h2>
                    <p className="mt-6 leading-relaxed text-gray-700 md:text-lg">{paragraph1}</p>
                    <p className="mt-4 leading-relaxed text-gray-700 md:text-lg">{paragraph2}</p>
                </Reveal>
            </div>
        </section>
    );
}
