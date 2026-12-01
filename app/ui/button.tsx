import Link from "next/link";
import { ButtonLabel } from "./Spinner";

type Variant = "primary" | "accent" | "outline" | "ghost" | "light";
type Size = "sm" | "md" | "lg";

interface ButtonProps {
    children: React.ReactNode;
    className?: string;
    onClick?: () => void;
    type?: "button" | "submit" | "reset";
    disabled?: boolean;
    /** Shows a spinner, disables the button and swaps the label for `loadingText` (if given). */
    loading?: boolean;
    loadingText?: React.ReactNode;
    /** Renders a link styled as a button instead of a <button>. */
    link?: string;
    variant?: Variant;
    size?: Size;
}

const variants: Record<Variant, string> = {
    primary: "bg-ink text-surface shadow-sm hover:bg-volt-500 hover:text-white hover:shadow-lg hover:shadow-volt-500/25",
    accent: "bg-volt-400 text-white shadow-[0_0_0_0] shadow-volt-400/0 hover:bg-volt-500 hover:shadow-[0_8px_30px_-6px] hover:shadow-volt-400/60",
    outline: "border border-ink/15 text-ink hover:border-ink hover:bg-ink hover:text-surface",
    ghost: "text-ink hover:bg-ink/5",
    light: "bg-white text-brand-950 hover:bg-brand-50",
};

const sizes: Record<Size, string> = {
    sm: "h-9 px-4 text-sm",
    md: "h-11 px-6 text-sm",
    lg: "h-12 px-7 text-base",
};

export function buttonClasses({ variant = "primary", size = "md", className = "" }: { variant?: Variant; size?: Size; className?: string } = {}) {
    return `inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.97] disabled:cursor-not-allowed disabled:active:scale-100 disabled:opacity-60 ${variants[variant]} ${sizes[size]} ${className}`;
}

export default function Button({ children, className, onClick, type = "button", disabled, loading = false, loadingText, link, variant, size }: ButtonProps) {
    const classes = buttonClasses({ variant, size, className });
    if (link) {
        return (
            <Link href={link} className={classes} onClick={onClick}>
                {children}
            </Link>
        );
    }
    return (
        <button className={classes} onClick={onClick} type={type} disabled={disabled || loading} aria-busy={loading || undefined}>
            <ButtonLabel loading={loading} loadingText={loadingText}>{children}</ButtonLabel>
        </button>
    );
}
