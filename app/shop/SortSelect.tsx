"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import Listbox from "../ui/Listbox";
import Spinner from "../ui/Spinner";

const OPTIONS = [
    { value: "newest", label: "Newest" },
    { value: "price-asc", label: "Price: low to high" },
    { value: "price-desc", label: "Price: high to low" },
    { value: "name", label: "Name A–Z" },
];

export default function SortSelect({ value, personalised = false }: { value: string; personalised?: boolean }) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const [pending, startTransition] = useTransition();

    const onChange = (sort: string) => {
        const params = new URLSearchParams(searchParams);
        if (sort === "newest") params.delete("sort");
        else params.set("sort", sort);
        params.delete("page");
        const qs = params.toString();
        startTransition(() => router.push(qs ? `${pathname}?${qs}` : pathname));
    };

    // With no sort chosen, signed-in shoppers see their department first ("Picked for you").
    const options = personalised ? [{ value: "newest", label: "Picked for you" }, ...OPTIONS.slice(1)] : OPTIONS;

    return (
        <div className="flex items-center gap-2 text-sm text-gray-600">
            {pending ? <Spinner className="size-4 text-volt-400" /> : null}
            <span id="sort-label">Sort by</span>
            <Listbox
                aria-labelledby="sort-label"
                options={options}
                value={value}
                onChange={onChange}
                disabled={pending}
                className="flex h-10 min-w-44 items-center justify-between gap-2 rounded-full border border-gray-300 bg-card px-4 text-sm font-medium text-gray-800 hover:border-gray-400"
                menuClassName="w-56"
                align="right"
            />
        </div>
    );
}
