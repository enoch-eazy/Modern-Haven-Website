/** Small circular loader that inherits the surrounding text colour, so it works on any button variant. */
export default function Spinner({ className = "size-4" }: { className?: string }) {
    return (
        <svg className={`shrink-0 animate-spin ${className}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" className="opacity-25" />
            <path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        </svg>
    );
}

/** Button contents that swap to a spinner + pending label while `loading`. */
export function ButtonLabel({ loading, loadingText, children }: { loading: boolean; loadingText?: React.ReactNode; children: React.ReactNode }) {
    if (!loading) return <>{children}</>;
    return (
        <>
            <Spinner />
            <span>{loadingText ?? children}</span>
        </>
    );
}

/** Centered spinner with a caption, for whole-page waits (redirects, session checks). */
export function PageLoader({ label = "Loading…", className = "min-h-[50vh]" }: { label?: string; className?: string }) {
    return (
        <div role="status" aria-live="polite" className={`flex flex-col items-center justify-center gap-3 text-sm text-gray-500 ${className}`}>
            <Spinner className="size-7 text-volt-400" />
            <span>{label}</span>
        </div>
    );
}

/** Pulsing placeholder block for skeleton screens. */
export function Skeleton({ className = "" }: { className?: string }) {
    return <div aria-hidden="true" className={`animate-pulse rounded-xl bg-gray-200 ${className}`} />;
}
