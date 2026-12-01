import { createElement } from "react"
import { FaInstagram, FaLinkedinIn, FaXTwitter } from "react-icons/fa6"
import { HiOutlineEnvelope, HiOutlineMapPin, HiOutlinePhone } from "react-icons/hi2"
import images from "@/public/images"
import { ApplicationRoutes } from "../components/constant/applicationRoutes"

/** Main navigation, shown in the header. */
export const MainNav = [
    { name: "Shop all", link: ApplicationRoutes.Shop },
    { name: "About", link: ApplicationRoutes.About },
    { name: "Contact", link: ApplicationRoutes.Contact },
]

export const FooterShopLinks = [
    { name: "All products", link: ApplicationRoutes.Shop },
    { name: "Gadgets", link: ApplicationRoutes.Gadgets },
    { name: "Clothing", link: ApplicationRoutes.Clothing },
    { name: "Perfumes", link: ApplicationRoutes.Perfumes },
    { name: "Jewelry", link: ApplicationRoutes.Jewelry },
    { name: "Makeup", link: ApplicationRoutes.Makeup },
    { name: "Men", link: ApplicationRoutes.Men },
    { name: "Women", link: ApplicationRoutes.Women },
    { name: "Kids & Teens", link: ApplicationRoutes.Kids },
]

export const FooterHelpLinks = [
    { name: "About us", link: ApplicationRoutes.About },
    { name: "Contact", link: ApplicationRoutes.Contact },
    { name: "My orders", link: ApplicationRoutes.Orders },
    { name: "Cart", link: ApplicationRoutes.Cart },
    { name: "Terms & Privacy", link: "/terms" },
]

/** The store's public inbox, set with NEXT_PUBLIC_STORE_EMAIL. Hidden from the site until it's set. */
export const STORE_EMAIL = process.env.NEXT_PUBLIC_STORE_EMAIL?.trim() || undefined
export const STORE_PHONE = { display: "+234 907 341 0982", href: "tel:+2349073410982" }
export const STORE_LOCATION = { display: "Lagos, Nigeria", href: "https://www.google.com/maps/search/?api=1&query=Lagos%2C%20Nigeria" }

export const Contact = [
    {
        name: STORE_PHONE.display,
        href: STORE_PHONE.href,
        icons: createElement(HiOutlinePhone, { className: "size-4" })
    },
    ...(STORE_EMAIL
        ? [{
            name: STORE_EMAIL,
            href: `mailto:${STORE_EMAIL}`,
            icons: createElement(HiOutlineEnvelope, { className: "size-4" })
        }]
        : []),
    {
        name: STORE_LOCATION.display,
        href: STORE_LOCATION.href,
        icons: createElement(HiOutlineMapPin, { className: "size-4" })
    },
]

export const Socials = [
    {
        name: "Instagram",
        href: "https://www.instagram.com/eazy_enoch?igsh=aXJhdGlxdGcwd2o0",
        icons: createElement(FaInstagram, { className: "size-5" })
    },
    {
        name: "X (Twitter)",
        href: "https://x.com/Eazy_Enoch",
        icons: createElement(FaXTwitter, { className: "size-4" })
    },
    {
        name: "LinkedIn",
        href: "https://www.linkedin.com/in/enoch-jesulana",
        icons: createElement(FaLinkedinIn, { className: "size-4" })
    }
]

export const NewSection = [
    {
        name: "New Arrivals",
        description: "Fresh drops in tech and fashion.",
        button: "Shop the latest",
        href: "/shop?sort=newest",
        image: images.catFlatlayClothes,
    },
    {
        name: "Best-Sellers",
        description: "The picks everyone keeps coming back for.",
        button: "Shop favourites",
        href: "/shop?featured=true",
        image: images.catHeadphones,
    },
    {
        name: "Trending Now",
        description: "What the family is loving this season.",
        button: "Shop the trends",
        href: "/shop",
        image: images.catGamingPc,
    }
]
