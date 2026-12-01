import { sectionPadding } from "../styles/styles";
import { ProductCardSkeleton } from "../components/product/ProductCard";
import { Skeleton } from "../ui/Spinner";

export default function ShopLoading() {
    return (
        <div className="pb-20" role="status" aria-label="Loading products">
            <div className="border-b border-gray-200 bg-card">
                <div className={`${sectionPadding} py-10`}>
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="mt-3 h-9 w-56" />
                    <Skeleton className="mt-6 h-11 max-w-xl rounded-full" />
                </div>
            </div>
            <div className={`${sectionPadding} mt-8 grid gap-8 lg:grid-cols-[220px_1fr]`}>
                <div className="flex gap-2 lg:flex-col">
                    {Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-9 w-24 rounded-full lg:w-full lg:rounded-xl" />)}
                </div>
                <div>
                    <div className="mb-5 flex justify-between">
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-10 w-44 rounded-full" />
                    </div>
                    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6">
                        {Array.from({ length: 6 }, (_, i) => <ProductCardSkeleton key={i} />)}
                    </div>
                </div>
            </div>
        </div>
    );
}
