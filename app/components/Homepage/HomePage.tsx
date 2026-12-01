import HeroSection from "./HeroSection";
import Marquee from "./Marquee";
import ValueProps from "./ValueProps";
import Departments from "./Departments";
import FeaturedProducts from "./FeaturedProducts";
import AboutSection from "./AboutSection";
import Category from "./Category";
import NewArrivals from "./NewArrivals";
import HeroBanner from "../shared/HeroBanner";

interface HomePageProps {
    /** The signed-in shopper's department (from the gender they gave at sign-up), if any. */
    audience?: "men" | "women";
    firstName?: string;
}

export default function HomePage({ audience, firstName }: HomePageProps) {
    return (
        <>
            <HeroSection />
            <Marquee />
            {/* Signed-in shoppers get their picks straight after the hero; everyone else sees the departments first. */}
            {audience ? (
                <>
                    <FeaturedProducts audience={audience} firstName={firstName} />
                    <Departments audience={audience} />
                    <ValueProps />
                </>
            ) : (
                <>
                    <ValueProps />
                    <Departments />
                    <FeaturedProducts />
                </>
            )}
            <NewArrivals />
            <Category />
            <AboutSection />
            <HeroBanner />
        </>
    );
}
