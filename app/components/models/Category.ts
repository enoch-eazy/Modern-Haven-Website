import images from "@/public/images";
import { StaticImageData } from "next/image";

// Every href points at the shop with the matching API filters
// (see the `category`, `audience` and `subcategory` fields on products).

export const CategoryItem: CategoryItem[] = [
    { image: images.menSuitPortrait, Item: "Men's fashion", href: "/shop?category=clothing&audience=men" },
    { image: images.womenGown, Item: "Women's fashion", href: "/shop?category=clothing&audience=women" },
    { image: images.catPerfumeRose, Item: "Perfumes", href: "/shop?category=perfumes" },
    { image: images.catNecklace, Item: "Jewelry", href: "/shop?category=jewelry" },
    { image: images.catMakeupPalette, Item: "Makeup", href: "/shop?category=makeup" },
    { image: images.gadgetHandheld, Item: "Games & gadgets", href: "/shop?category=gadgets" },
];

export const CategoryItemMen: CategoryItem[] = [
    { image: images.catShirts, Item: "Shirts", href: "/shop?audience=men&subcategory=shirts" },
    { image: images.catCologne, Item: "Fragrance", href: "/shop?category=perfumes&audience=men,unisex" },
    { image: images.catSmartwatch, Item: "Watches", href: "/shop?audience=men&subcategory=watches" },
    { image: images.catMenBracelet, Item: "Bracelets & chains", href: "/shop?category=jewelry&audience=men" },
    { image: images.catSweatshirt, Item: "Sweaters", href: "/shop?audience=men&subcategory=sweaters" },
    { image: images.catSneakersBrown, Item: "Shoes", href: "/shop?audience=men&subcategory=shoes" },
];

export const CategoryItemWomen: CategoryItem[] = [
    { image: images.womenFloral, Item: "Dresses", href: "/shop?audience=women&subcategory=dresses" },
    { image: images.catMakeupSet, Item: "Makeup", href: "/shop?category=makeup" },
    { image: images.catPerfumeRose, Item: "Perfume", href: "/shop?category=perfumes&audience=women,unisex" },
    { image: images.catNecklace, Item: "Jewelry", href: "/shop?category=jewelry&audience=women" },
    { image: images.catHandbag, Item: "Handbags", href: "/shop?audience=women&subcategory=handbags" },
    { image: images.catJacket, Item: "Jackets", href: "/shop?audience=women&subcategory=jackets" },
];

export const CategoryItemKids: CategoryItem[] = [
    { image: images.catJeans, Item: "Trousers", href: "/shop?audience=kids&subcategory=trousers" },
    { image: images.catHoodie, Item: "Hoodies", href: "/shop?audience=kids&subcategory=hoodies" },
    { image: images.catKidsTee, Item: "T-shirts", href: "/shop?audience=kids&subcategory=t-shirts" },
    { image: images.catToys, Item: "Toys", href: "/shop?audience=kids&subcategory=toys" },
    { image: images.catSneakersPastel, Item: "Sneakers", href: "/shop?audience=kids&subcategory=sneakers" },
    { image: images.gadgetHandheld, Item: "Consoles & games", href: "/shop?audience=kids&subcategory=consoles" },
];

export interface CategoryItem {
    image: StaticImageData;
    Item: string;
    href: string;
}
export interface CategoryProps {
    sectionTitle: string;
    categoryItem: CategoryItem[];
    eyebrow?: string;
}
