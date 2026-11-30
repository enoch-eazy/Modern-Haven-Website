"use client";

import { useEffect, useState } from "react";
import { HiOutlineMoon, HiOutlineSun } from "react-icons/hi2";

const STORAGE_KEY = "theme";

/**
 * Runs inline in <head> before first paint so the page never flashes the wrong theme.
 * Uses the saved choice if there is one, otherwise the OS setting.
 */
export const themeInitScript = `(function(){try{var t=localStorage.getItem("${STORAGE_KEY}");var d=t?t==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",d)}catch(e){}})()`;

export default function ThemeToggle({ className = "" }: { className?: string }) {
    // null until mounted: the server can't know the theme, so render a neutral icon first.
    const [dark, setDark] = useState<boolean | null>(null);

    useEffect(() => {
        setDark(document.documentElement.classList.contains("dark"));

        // Follow OS changes until the visitor picks a theme themselves.
        const media = window.matchMedia("(prefers-color-scheme: dark)");
        const onChange = (event: MediaQueryListEvent) => {
            if (localStorage.getItem(STORAGE_KEY)) return;
            document.documentElement.classList.toggle("dark", event.matches);
            setDark(event.matches);
        };
        media.addEventListener("change", onChange);
        return () => media.removeEventListener("change", onChange);
    }, []);

    const toggle = () => {
        const next = !document.documentElement.classList.contains("dark");
        document.documentElement.classList.toggle("dark", next);
        localStorage.setItem(STORAGE_KEY, next ? "dark" : "light");
        setDark(next);
    };

    return (
        <button
            type="button"
            onClick={toggle}
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            className={`grid size-10 place-items-center rounded-full text-ink hover:bg-ink/5 ${className}`}
        >
            {dark ? <HiOutlineSun className="size-6" /> : <HiOutlineMoon className="size-6" />}
        </button>
    );
}
