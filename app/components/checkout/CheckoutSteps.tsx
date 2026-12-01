import { HiCheck } from "react-icons/hi2";

const STEPS = ["Cart", "Delivery", "Payment", "Done"] as const;
export type CheckoutStep = (typeof STEPS)[number];

/** Cart → Delivery → Payment → Done progress bar shown across the buying flow. */
export default function CheckoutSteps({ current }: { current: CheckoutStep }) {
    const currentIndex = STEPS.indexOf(current);
    return (
        <ol className="flex items-center gap-2 text-xs font-medium sm:text-sm" aria-label="Checkout progress">
            {STEPS.map((step, index) => {
                const done = index < currentIndex;
                const active = index === currentIndex;
                return (
                    <li key={step} className="flex flex-1 items-center gap-2 last:flex-none" aria-current={active ? "step" : undefined}>
                        <span
                            className={`grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold ${
                                done ? "bg-ink text-surface" : active ? "bg-volt-400 text-white" : "bg-card text-gray-500 ring-1 ring-gray-300"
                            }`}
                        >
                            {done ? <HiCheck className="size-4" aria-hidden="true" /> : index + 1}
                        </span>
                        {/* On phones only the current step is labelled, so the bar fits. */}
                        <span className={active ? "text-ink" : "sr-only text-gray-500 sm:not-sr-only"}>
                            {step}
                            {done && <span className="sr-only"> (completed)</span>}
                        </span>
                        {index < STEPS.length - 1 && <span className={`h-px flex-1 ${done ? "bg-ink" : "bg-gray-300"}`} aria-hidden="true" />}
                    </li>
                );
            })}
        </ol>
    );
}
