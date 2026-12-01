import { PageLoader } from "./ui/Spinner";

/** Fallback for any route without its own loading.tsx. */
export default function Loading() {
    return <PageLoader className="min-h-[60vh]" />;
}
