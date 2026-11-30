import images from "@/public/images";
import { StaticImageData } from "next/image";

export interface ImageCarouselProps {
    id: number;
    image: StaticImageData;
    alt: string;
    /** CSS object-position, to keep the subject in frame when the slide is cropped. */
    position?: string;
}

export const ImageHomeCarousel: ImageCarouselProps[] = [
    { id: 1, image: images.homeNeonController, alt: "Game controller under neon light", position: "center" },
    { id: 2, image: images.homeStreetStyle, alt: "Man in a leather jacket on a city street", position: "center 30%" },
    { id: 3, image: images.gadgetConsole, alt: "Games console and controller", position: "center" },
    { id: 4, image: images.homeFashionTeal, alt: "Woman in a bold outfit against a teal wall", position: "center 25%" },
    { id: 5, image: images.homeShopping, alt: "Woman carrying shopping bags", position: "center 30%" },
];

export const ImageMenCarousel: ImageCarouselProps[] = [
    { id: 1, image: images.menSuit, alt: "Man in a navy suit", position: "center 25%" },
    { id: 2, image: images.menCasualWall, alt: "Man in casual wear sitting by a round window", position: "center" },
    { id: 3, image: images.menJacketWatch, alt: "Close-up of a jacket and wristwatch", position: "center" },
    { id: 4, image: images.menBlackTee, alt: "Man in a black T-shirt", position: "center 25%" },
];

export const ImageWomenCarousel: ImageCarouselProps[] = [
    { id: 1, image: images.womenYellow, alt: "Woman in a bright yellow tracksuit", position: "center 30%" },
    { id: 2, image: images.womenFloral, alt: "Woman in a floral dress by the sea", position: "center 30%" },
    { id: 3, image: images.womenRedTop, alt: "Woman in a red top and sunglasses", position: "center 25%" },
    { id: 4, image: images.womenGown, alt: "Woman in an off-shoulder gown", position: "center 25%" },
];

export const ImageKidsCarousel: ImageCarouselProps[] = [
    { id: 1, image: images.kidsFriends, alt: "Two kids smiling outdoors", position: "center 30%" },
    { id: 2, image: images.gadgetHandheld, alt: "Handheld games console", position: "center" },
    { id: 3, image: images.kidsWall, alt: "Child posing against a blue wall", position: "center 30%" },
    { id: 4, image: images.gadgetConsole, alt: "Games console and controller", position: "center" },
];
