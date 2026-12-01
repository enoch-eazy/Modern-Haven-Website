"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { useEffect, useRef, useState } from "react";
import { HiOutlineArrowRightOnRectangle, HiOutlineClipboardDocumentList, HiOutlineUser } from "react-icons/hi2";
import { buttonClasses } from "@/app/ui/button";
import Spinner, { ButtonLabel, Skeleton } from "@/app/ui/Spinner";

export default function AccountMenu({ mobile = false }: { mobile?: boolean }) {
    const { data: session, status } = useSession();
    const pathname = usePathname();
    const [open, setOpen] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);
    const ref = useRef<HTMLDivElement>(null);
    const onSignup = pathname === "/signup";
    const onLogin = pathname === "/login";

    useEffect(() => {
        if (!open) return;
        const onClick = (event: MouseEvent) => {
            if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
        };
        document.addEventListener("mousedown", onClick);
        return () => document.removeEventListener("mousedown", onClick);
    }, [open]);

    if (status === "loading") {
        return mobile ? (
            <div className="grid grid-cols-2 gap-2"><Skeleton className="h-11 rounded-full" /><Skeleton className="h-11 rounded-full" /></div>
        ) : (
            <Skeleton className="ml-1 h-8 w-20 rounded-full sm:h-9" />
        );
    }

    if (!session) {
        // The button for the page you're on turns electric blue with a soft ring, so it reads as "you are here".
        const activeRing = "ring-2 ring-volt-400/40 ring-offset-2 ring-offset-surface";
        const signupClasses = (size: "sm" | "md", extra = "") =>
            buttonClasses({ variant: onSignup ? "accent" : "primary", size, className: `${onSignup ? activeRing : ""} ${extra}` });
        return mobile ? (
            <div className="grid grid-cols-2 gap-2">
                <Link href="/login" aria-current={onLogin ? "page" : undefined} className={buttonClasses({ variant: "outline", className: onLogin ? "!border-ink !bg-ink !text-surface" : "" })}>Log in</Link>
                <Link href="/signup" aria-current={onSignup ? "page" : undefined} className={signupClasses("md")}>Sign up</Link>
            </div>
        ) : (
            <div className="ml-1 flex items-center gap-1.5">
                <Link
                    href="/login"
                    aria-current={onLogin ? "page" : undefined}
                    className={buttonClasses({ variant: "ghost", size: "sm", className: `max-md:hidden ${onLogin ? "bg-ink/10" : ""}` })}
                >
                    Log in
                </Link>
                <Link href="/signup" aria-current={onSignup ? "page" : undefined} className={signupClasses("sm", "!h-8 !px-3.5 sm:!h-9 sm:!px-4")}>
                    Sign up
                </Link>
            </div>
        );
    }

    const firstName = session.user?.name?.split(" ")[0] ?? "there";
    const logOut = () => {
        setLoggingOut(true);
        signOut({ callbackUrl: "/" }).catch(() => setLoggingOut(false));
    };

    if (mobile) {
        return (
            <div className="flex flex-col gap-2">
                <p className="px-1 text-sm text-gray-500">Signed in as <span className="font-semibold text-gray-800">{session.user?.email}</span></p>
                <Link href="/orders" className={buttonClasses({ variant: "outline" })}>My orders</Link>
                <button type="button" onClick={logOut} disabled={loggingOut} className={buttonClasses({ variant: "ghost", className: "text-red-600" })}>
                    <ButtonLabel loading={loggingOut} loadingText="Logging out…">Log out</ButtonLabel>
                </button>
            </div>
        );
    }

    return (
        <div className="relative" ref={ref}>
            <button
                type="button"
                onClick={() => setOpen((value) => !value)}
                aria-expanded={open}
                aria-haspopup="menu"
                className="flex h-10 items-center gap-2 rounded-full pl-2 pr-3 text-sm font-medium text-ink hover:bg-ink/5"
            >
                <span className="grid size-7 place-items-center rounded-full bg-brand-900 text-xs font-bold uppercase text-volt-400 dark:bg-brand-800">
                    {firstName[0]}
                </span>
                <span className="hidden md:inline">Hi, {firstName}</span>
            </button>
            {open && (
                <div role="menu" className="absolute right-0 mt-2 w-56 animate-fade-in overflow-hidden rounded-2xl border border-gray-100 bg-card py-2 shadow-xl">
                    <p className="truncate px-4 pb-2 text-xs text-gray-500">{session.user?.email}</p>
                    <Link role="menuitem" href="/orders" onClick={() => setOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-gray-50">
                        <HiOutlineClipboardDocumentList className="size-5 text-gray-500" /> My orders
                    </Link>
                    <Link role="menuitem" href="/cart" onClick={() => setOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-gray-50">
                        <HiOutlineUser className="size-5 text-gray-500" /> Cart &amp; checkout
                    </Link>
                    <button role="menuitem" type="button" onClick={logOut} disabled={loggingOut} className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-red-600 hover:bg-red-50 disabled:opacity-70">
                        {loggingOut ? <Spinner className="size-5" /> : <HiOutlineArrowRightOnRectangle className="size-5" />}
                        {loggingOut ? "Logging out…" : "Log out"}
                    </button>
                </div>
            )}
        </div>
    );
}
