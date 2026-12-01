import { sectionPadding } from "../../styles/styles";
import { Skeleton } from "../../ui/Spinner";

export default function ProductLoading() {
    return (
        <div className="pb-20" role="status" aria-label="Loading product">
            <div className={`${sectionPadding} pt-6`}>
                <Skeleton className="h-4 w-64" />
            </div>
            <div className={`${sectionPadding} mt-6 grid gap-10 lg:grid-cols-2 lg:gap-16`}>
                <Skeleton className="aspect-square rounded-3xl" />
                <div className="flex flex-col">
                    <div className="flex gap-2">
                        <Skeleton className="h-6 w-20 rounded-full" />
                        <Skeleton className="h-6 w-16 rounded-full" />
                    </div>
                    <Skeleton className="mt-4 h-10 w-3/4" />
                    <Skeleton className="mt-4 h-8 w-32" />
                    <Skeleton className="mt-2 h-4 w-20" />
                    <div className="mt-6 space-y-2">
                        <Skeleton className="h-4" />
                        <Skeleton className="h-4" />
                        <Skeleton className="h-4 w-2/3" />
                    </div>
                    <Skeleton className="mt-8 h-12 rounded-full" />
                    <Skeleton className="mt-8 h-40 rounded-2xl" />
                </div>
            </div>
        </div>
    );
}
