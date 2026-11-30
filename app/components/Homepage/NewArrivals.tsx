import Image from "next/image";
import Link from "next/link";
import { HiArrowRight } from "react-icons/hi2";
import { NewSection } from "@/app/utils";
import Reveal from "@/app/ui/Reveal";
import { sectionEyebrow, sectionPadding, sectionTitle } from "@/app/styles/styles";

/** Dark band with three collection cards. */
export default function NewArrivals() {
    return (
        <section className="relative isolate overflow-hidden bg-brand-950 py-20 text-white md:py-28" aria-labelledby="collections-heading">
            <div className="absolute inset-0 -z-10 bg-tech-grid opacity-60 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" aria-hidden="true" />
            <div className="pointer-events-none absolute left-1/2 top-0 -z-10 size-[36rem] -translate-x-1/2 -translate-y-1/2 animate-glow rounded-full bg-brand-600/30 blur-3xl" aria-hidden="true" />
            <div className={sectionPadding}>
                <Reveal className="mb-12 text-center">
                    <p className={`${sectionEyebrow} !text-volt-400 before:!bg-volt-400`}>Collections</p>
                    <h2 id="collections-heading" className={`${sectionTitle} mt-3 !text-white`}>
                        Find your next <span className="text-gradient">favourite</span>
                    </h2>
                    <p className="mx-auto mt-4 max-w-lg text-white/65">Our latest arrivals, best-sellers and what&apos;s trending, in fashion and in tech.</p>
                </Reveal>
                <div className="grid gap-4 md:grid-cols-3 md:gap-6">
                    {NewSection.map((item, i) => (
                        <Reveal key={item.name} delay={i * 120}>
                            <Link href={item.href} className="group relative isolate flex h-[440px] overflow-hidden rounded-[2rem] ring-1 ring-white/10">
                                <Image
                                    src={item.image}
                                    alt=""
                                    fill
                                    sizes="(min-width: 768px) 33vw, 100vw"
                                    placeholder="blur"
                                    className="-z-20 object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-110"
                                />
                                <div className="absolute inset-0 -z-10 bg-gradient-to-t from-brand-950 via-brand-950/30 to-transparent" />
                                <span className="absolute left-6 top-6 font-mono text-xs text-white/70">0{i + 1}</span>
                                <div className="mt-auto p-6 md:p-8">
                                    <h3 className="text-2xl font-bold md:text-3xl">{item.name}</h3>
                                    <p className="mt-1 text-sm text-white/70">{item.description}</p>
                                    <span className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-brand-950 transition-all duration-300 group-hover:gap-3 group-hover:bg-volt-400 group-hover:text-white">
                                        {item.button} <HiArrowRight />
                                    </span>
                                </div>
                            </Link>
                        </Reveal>
                    ))}
                </div>
            </div>
        </section>
    );
}
