import Image from "next/image";
import Link from "next/link";
import { HiArrowRight } from "react-icons/hi2";
import type { CategoryProps } from "@/app/components/models/Category";
import Reveal from "@/app/ui/Reveal";
import { buttonClasses } from "@/app/ui/button";
import { sectionEyebrow, sectionPadding, sectionTitle } from "@/app/styles/styles";

const CategorySection: React.FC<CategoryProps> = ({ sectionTitle: title, categoryItem, eyebrow = "Browse" }) => {
    return (
        <section className={`${sectionPadding} py-20 md:py-28`}>
            <Reveal className="mb-12 text-center">
                <p className={sectionEyebrow}>{eyebrow}</p>
                <h2 className={`${sectionTitle} mt-3`}>{title}</h2>
            </Reveal>
            <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 md:gap-6">
                {categoryItem.map((item, i) => (
                    <Reveal key={item.href} delay={(i % 3) * 90}>
                        <Link
                            href={item.href}
                            className="group relative isolate flex aspect-[4/5] overflow-hidden rounded-3xl bg-brand-950 ring-1 ring-black/5 transition-shadow duration-500 hover:shadow-2xl hover:shadow-brand-600/20 sm:aspect-[4/3]"
                        >
                            <Image
                                src={item.image}
                                alt=""
                                fill
                                sizes="(min-width: 768px) 33vw, 50vw"
                                placeholder="blur"
                                className="-z-20 object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-110"
                            />
                            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-brand-950/85 via-brand-950/10 to-transparent" />
                            <div className="mt-auto flex w-full items-center justify-between gap-2 p-4 text-white md:p-6">
                                <p className="font-display text-base font-bold md:text-xl">{item.Item}</p>
                                <span className="grid size-9 shrink-0 -translate-x-2 place-items-center rounded-full bg-volt-400 text-brand-950 opacity-0 transition-all duration-500 group-hover:translate-x-0 group-hover:opacity-100 md:size-10">
                                    <HiArrowRight className="size-4" />
                                </span>
                            </div>
                        </Link>
                    </Reveal>
                ))}
            </div>
            <div className="mt-12 text-center">
                <Link href="/shop" className={buttonClasses({ variant: "outline", size: "lg" })}>
                    Shop all products
                </Link>
            </div>
        </section>
    );
};

export default CategorySection;
