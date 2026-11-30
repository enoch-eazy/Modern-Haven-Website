import Image, { type StaticImageData } from "next/image";
import { sectionPadding } from "@/app/styles/styles";

export default function PageHero({ image, eyebrow, title, children }: { image: StaticImageData; eyebrow?: string; title: string; children?: React.ReactNode }) {
    return (
        <section className="relative isolate overflow-hidden bg-brand-950">
            <Image src={image} alt="" fill priority sizes="100vw" placeholder="blur" className="-z-20 animate-ken-burns object-cover" style={{ animationDuration: "14s" }} />
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-brand-950/95 via-brand-950/75 to-brand-950/30" />
            <div className="absolute inset-0 -z-10 bg-tech-grid opacity-40 [mask-image:linear-gradient(to_right,black,transparent_70%)]" />
            <div className={`${sectionPadding} py-24 text-white md:py-36`}>
                {eyebrow && (
                    <p className="inline-flex animate-rise items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] ring-1 ring-white/20 backdrop-blur">
                        <span className="size-1.5 rounded-full bg-volt-400" />
                        {eyebrow}
                    </p>
                )}
                <h1 className="mt-5 max-w-3xl animate-rise text-4xl font-bold md:text-7xl" style={{ animationDelay: "80ms" }}>{title}</h1>
                {children && (
                    <div className="mt-6 max-w-xl animate-rise text-base text-white/75 md:text-lg" style={{ animationDelay: "160ms" }}>
                        {children}
                    </div>
                )}
            </div>
        </section>
    );
}
