"use client";

import { useFormStatus } from "react-dom";
import Spinner from "../ui/Spinner";

/** Submit button for the shop search; spins while next/form navigates to the results. */
export default function SearchButton() {
    const { pending } = useFormStatus();
    return (
        <button
            type="submit"
            disabled={pending}
            aria-busy={pending}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-sm font-semibold text-surface hover:bg-volt-500 hover:text-white disabled:cursor-wait disabled:opacity-70"
        >
            {pending && <Spinner />}
            Search
        </button>
    );
}
