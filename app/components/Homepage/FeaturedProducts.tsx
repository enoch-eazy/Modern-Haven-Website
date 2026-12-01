"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { HiArrowRight } from "react-icons/hi2";
import { apiFetch, type Product, type ProductList } from "@/lib/api";
import { sectionEyebrow, sectionPadding, sectionTitle } from "@/app/styles/styles";
import ProductCard, { ProductCardSkeleton } from "../product/ProductCard";

interface FeaturedProductsProps {
    /** When set, the grid is built around this department (plus unisex pieces). */
    audience?: "men" | "women";
    firstName?: string;
}

export default function FeaturedProducts({ audience, firstName }: FeaturedProductsProps) {
    const [products, setProducts] = useState<Product[] | null>(null);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        // Personalised: featured picks for their department first, then their newest arrivals,
        // then anything else (still ranked their department first) so the rows stay full.
        const requests = audience
            ? [
                  `/api/products?featured=true&audience=${audience},unisex&limit=8`,
                  `/api/products?audience=${audience},unisex&limit=8`,
                  `/api/products?boost=${audience}&limit=8`,
              ]
            : ["/api/products?featured=true&limit=8", "/api/products?limit=8"];

        Promise.all(requests.map((path) => apiFetch<ProductList>(path)))
            .then((lists) => {
                const seen = new Set<string>();
                const items = lists
                    .flatMap((list) => list.items)
                    .filter((p) => !seen.has(p.id) && seen.add(p.id))
                    .slice(0, 8);
                return items.length >= 4 ? items.slice(0, items.length - (items.length % 4)) : items;
            })
            .then(setProducts)
            .catch(() => setFailed(true));
    }, [audience]);

    // Keep the homepage clean if the API is down or the catalogue is still empty.
    if (failed || products?.length === 0) return null;

    const department = audience === "men" ? "Men" : "Women";
    const shopHref = audience ? `/shop?audience=${audience},unisex` : "/shop";

    return (
        <section className="bg-card py-16 md:py-24" aria-labelledby="featured-heading">
            <div className={sectionPadding}>
                <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <p className={sectionEyebrow}>{audience ? `${department}'s edit` : "Handpicked"}</p>
                        <h2 id="featured-heading" className={`${sectionTitle} mt-2`}>
                            {audience ? (firstName ? `Picked for you, ${firstName}` : "Picked for you") : "Featured right now"}
                        </h2>
                        {audience && (
                            <p className="mt-2 max-w-lg text-gray-600">
                                {audience === "men"
                                    ? "Shirts, sneakers, fragrance and the watches and chains to finish the look."
                                    : "Dresses, perfume, makeup and jewelry, picked to match your style."}
                            </p>
                        )}
                    </div>
                    <Link href={shopHref} className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:text-ink">
                        {audience ? `Shop all ${department.toLowerCase()}'s` : "View all products"} <HiArrowRight />
                    </Link>
                </div>
                <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
                    {products
                        ? products.map((product) => <ProductCard key={product.id} product={product} />)
                        : Array.from({ length: 4 }, (_, i) => <ProductCardSkeleton key={i} />)}
                </div>
            </div>
        </section>
    );
}
