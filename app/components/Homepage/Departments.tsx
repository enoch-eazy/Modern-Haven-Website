import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { HiArrowUpRight } from "react-icons/hi2";
import images from "@/public/images";
import Reveal from "@/app/ui/Reveal";
import { sectionEyebrow, sectionPadding, sectionTitle } from "@/app/styles/styles";

interface TileProps {
    href: string;
    image: StaticImageData;
    title: string;
    text: string;
    tag?: string;
    position?: string;
}

function Tile({ href, image, title, text, tag, position = "center" }: TileProps) {
    return (
        <Link href={href} className="group relative isolate flex h-full overflow-hidden rounded-[2rem] bg-brand-950">
            <Image
                src={image}
                alt=""
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                placeholder="blur"
                style={{ objectPosition: position }}
                className="-z-20 object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-110"
            />
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-brand-950/90 via-brand-950/25 to-transparent" />
            {tag && (
                <span className="absolute left-5 top-5 rounded-full bg-volt-400 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">{tag}</span>
            )}
            <div className="mt-auto flex w-full items-end justify-between gap-4 p-6 text-white md:p-8">
                <div className="transition-transform duration-500 group-hover:-translate-y-1">
                    <h3 className="text-2xl font-bold md:text-3xl">{title}</h3>
                    <p className="mt-1 text-sm text-white/75 md:text-base">{text}</p>
                </div>
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-white text-brand-950 transition-all duration-500 group-hover:rotate-45 group-hover:bg-volt-400 group-hover:text-white">
                    <HiArrowUpRight className="size-5" />
                </span>
            </div>
        </Link>
    );
}

const MEN: TileProps = { href: "/men", image: images.menCasualWall, title: "Men", text: "Shirts, shoes, fragrance, watches", position: "center 30%" };
const WOMEN: TileProps = { href: "/women", image: images.womenRedTop, title: "Women", text: "Dresses, makeup, perfume, jewelry", position: "center 25%" };

/**
 * Bento grid: gadgets and clothing, the three departments, then beauty (perfumes, jewelry, makeup).
 * A signed-in shopper's own department takes the bigger tile and is tagged "For you".
 */
export default function Departments({ audience }: { audience?: "men" | "women" }) {
    const mine = audience === "men" ? MEN : WOMEN;
    const other = audience === "men" ? WOMEN : MEN;
    const forYou = audience ? "For you" : undefined;

    return (
        <section className={`${sectionPadding} py-20 md:py-28`} aria-labelledby="departments-heading">
            <Reveal className="mb-12 flex flex-wrap items-end justify-between gap-6">
                <div>
                    <p className={sectionEyebrow}>Tech, fashion &amp; beauty</p>
                    <h2 id="departments-heading" className={`${sectionTitle} mt-3 max-w-xl`}>What are you shopping for today?</h2>
                </div>
                <p className="max-w-sm text-gray-600">From next-gen consoles to the outfit, the scent and the finishing touches. Pick a lane, or browse them all.</p>
            </Reveal>
            <div className="grid auto-rows-[260px] gap-4 md:auto-rows-[300px] md:grid-cols-6 md:gap-5">
                <Reveal className="md:col-span-4 md:row-span-2">
                    <Tile href="/shop?category=gadgets" image={images.gadgetControllerConsole} tag="Gadgets" title="Tech that performs" text="Consoles, controllers, smartwatches, audio & more" />
                </Reveal>
                <Reveal className="md:col-span-2" delay={100}>
                    <Tile href="/shop?category=clothing" image={images.storeRack} tag="Clothing" title="Wardrobe edit" text="Everyday style for everyone" />
                </Reveal>
                <Reveal className="md:col-span-2" delay={200}>
                    <Tile {...other} />
                </Reveal>
                <Reveal className="md:col-span-3" delay={100}>
                    <Tile {...mine} tag={forYou} />
                </Reveal>
                <Reveal className="md:col-span-3" delay={200}>
                    <Tile href="/kids" image={images.kidsFriends} title="Kids & Teens" text="Hoodies, sneakers, games" position="center 30%" />
                </Reveal>
                <Reveal className="md:col-span-2" delay={100}>
                    <Tile href="/shop?category=perfumes" image={audience === "men" ? images.catCologne : images.catPerfumeRose} tag="New" title="Perfumes" text="Signature scents & body mists" />
                </Reveal>
                <Reveal className="md:col-span-2" delay={200}>
                    <Tile href="/shop?category=jewelry" image={audience === "men" ? images.catMenBracelet : images.catNecklace} tag="New" title="Jewelry" text="Necklaces, rings, bracelets" />
                </Reveal>
                <Reveal className="md:col-span-2" delay={300}>
                    <Tile href="/shop?category=makeup" image={images.catMakeupPalette} tag="New" title="Makeup" text="Palettes, lips & kits" />
                </Reveal>
            </div>
        </section>
    );
}
