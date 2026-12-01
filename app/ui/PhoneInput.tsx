"use client";

import {
    AsYouType,
    getCountries,
    getCountryCallingCode,
    getExampleNumber,
    isValidPhoneNumber,
    parsePhoneNumberFromString,
    type CountryCode,
} from "libphonenumber-js";
import examples from "libphonenumber-js/mobile/examples";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { HiChevronDown, HiMagnifyingGlass } from "react-icons/hi2";
import { useDismiss } from "./useDismiss";

// Phone numbers go in and out as international E.164 strings (+2348012345678). Numbers saved
// before this existed (08012345678) are read as Nigerian.

export const DEFAULT_COUNTRY: CountryCode = "NG";

/** True if `value` is a real, dialable number for its country. */
export function isValidPhone(value: string) {
    return isValidPhoneNumber(value || "", DEFAULT_COUNTRY);
}

interface Country {
    code: CountryCode;
    name: string;
    dial: string;
}

let cachedCountries: Country[] | null = null;
function allCountries(): Country[] {
    if (cachedCountries) return cachedCountries;
    const names = new Intl.DisplayNames(["en"], { type: "region" });
    cachedCountries = getCountries()
        .map((code) => ({ code, name: names.of(code) ?? code, dial: `+${getCountryCallingCode(code)}` }))
        .sort((a, b) => a.name.localeCompare(b.name));
    return cachedCountries;
}

function Flag({ code }: { code: CountryCode }) {
    // SVGs copied from the country-flag-icons package into /public/flags.
    return (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={`/flags/${code}.svg`} alt="" width={22} height={15} loading="lazy" className="h-[15px] w-[22px] shrink-0 rounded-[3px] object-cover ring-1 ring-black/10" />
    );
}

interface PhoneInputProps {
    id?: string;
    value: string;
    onChange: (value: string) => void;
    invalid?: boolean;
    "aria-describedby"?: string;
}

export default function PhoneInput({ id, value, onChange, invalid, ...aria }: PhoneInputProps) {
    const autoId = useId();
    const listId = `${autoId}-countries`;
    const rootRef = useRef<HTMLDivElement>(null);
    const searchRef = useRef<HTMLInputElement>(null);
    const listRef = useRef<HTMLUListElement>(null);
    const numberRef = useRef<HTMLInputElement>(null);

    const [country, setCountry] = useState<CountryCode>(DEFAULT_COUNTRY);
    const [national, setNational] = useState("");
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");
    const [active, setActive] = useState(0);
    const lastEmitted = useRef<string | null>(null);

    // Pick up values set from outside (e.g. pre-filled from the account), without fighting typing.
    useEffect(() => {
        if (value === lastEmitted.current) return;
        const parsed = value ? parsePhoneNumberFromString(value, DEFAULT_COUNTRY) : undefined;
        if (parsed?.country) {
            setCountry(parsed.country);
            setNational(parsed.formatNational()); // "0801 234 5678", the way people write it locally
        } else if (!value) {
            setNational("");
        }
        lastEmitted.current = value;
    }, [value]);

    const emit = (nextCountry: CountryCode, text: string) => {
        const digits = text.replace(/\D/g, "");
        const result = digits ? `+${getCountryCallingCode(nextCountry)}${digits.replace(/^0+/, "")}` : "";
        // Prefer the library's canonical form when the number parses (handles trunk prefixes).
        const parsed = digits ? parsePhoneNumberFromString(digits, nextCountry) : undefined;
        const next = parsed?.isValid() ? parsed.number : result;
        lastEmitted.current = next;
        onChange(next);
    };

    const countries = useMemo(allCountries, []);
    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase().replace(/^\+/, "");
        if (!q) return countries;
        const matches = countries.filter(
            (c) => c.name.toLowerCase().includes(q) || c.dial.slice(1).startsWith(q) || c.code.toLowerCase() === q,
        );
        // Names that start with the search ("gha" -> Ghana) before ones that merely contain it (Afghanistan).
        const starts = (c: Country) => (c.name.toLowerCase().startsWith(q) || c.code.toLowerCase() === q ? 0 : 1);
        return matches.sort((a, b) => starts(a) - starts(b));
    }, [countries, query]);

    const close = useCallback(() => {
        setOpen(false);
        setQuery("");
    }, []);
    useDismiss(rootRef, open, close);

    const openMenu = () => {
        setQuery("");
        setActive(Math.max(0, countries.findIndex((c) => c.code === country)));
        setOpen(true);
    };

    useEffect(() => {
        if (open) searchRef.current?.focus();
    }, [open]);
    useEffect(() => {
        if (open) listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
    }, [open, active]);

    const choose = (next: Country | undefined) => {
        if (!next) return;
        setCountry(next.code);
        emit(next.code, national);
        close();
        numberRef.current?.focus();
    };

    const onSearchKey = (event: React.KeyboardEvent) => {
        if (event.key === "ArrowDown") {
            event.preventDefault();
            setActive((i) => Math.min(filtered.length - 1, i + 1));
        } else if (event.key === "ArrowUp") {
            event.preventDefault();
            setActive((i) => Math.max(0, i - 1));
        } else if (event.key === "Enter") {
            event.preventDefault();
            choose(filtered[active]);
        }
    };

    const current = countries.find((c) => c.code === country)!;
    const example = getExampleNumber(country, examples)?.formatNational();

    return (
        <div ref={rootRef} className="relative">
            <div
                className={`flex w-full items-stretch rounded-xl border bg-card transition-[border-color,box-shadow] focus-within:border-brand-600 focus-within:ring-3 focus-within:ring-brand-600/20 ${
                    invalid ? "border-red-500" : "border-gray-300"
                }`}
            >
                <button
                    type="button"
                    aria-label={`Country code: ${current.name} ${current.dial}`}
                    aria-haspopup="listbox"
                    aria-expanded={open}
                    aria-controls={open ? listId : undefined}
                    onClick={() => (open ? close() : openMenu())}
                    className="flex shrink-0 cursor-pointer items-center gap-1.5 self-stretch rounded-l-xl border-r border-gray-200 pl-3 pr-2 text-sm font-medium text-gray-800 hover:bg-gray-50"
                >
                    <Flag code={country} />
                    <span>{current.dial}</span>
                    <HiChevronDown className={`size-3.5 text-gray-500 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
                </button>
                <input
                    ref={numberRef}
                    id={id}
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel-national"
                    value={national}
                    placeholder={example ?? "Phone number"}
                    onChange={(event) => {
                        const raw = event.target.value;
                        let digits = raw.replace(/\D/g, "");
                        // Backspacing over a space or bracket removes no digit; drop one so it isn't stuck.
                        if (raw.length < national.length && digits === national.replace(/\D/g, "")) digits = digits.slice(0, -1);
                        const next = digits ? new AsYouType(country).input(digits) : "";
                        setNational(next);
                        emit(country, next);
                    }}
                    onPaste={(event) => {
                        // A pasted international number (+44…) switches the country too.
                        const pasted = event.clipboardData.getData("text").trim();
                        const parsed = pasted.startsWith("+") ? parsePhoneNumberFromString(pasted) : undefined;
                        if (parsed?.country) {
                            event.preventDefault();
                            setCountry(parsed.country);
                            const text = parsed.formatNational();
                            setNational(text);
                            emit(parsed.country, text);
                        }
                    }}
                    aria-invalid={invalid || undefined}
                    {...aria}
                    className="min-w-0 flex-1 bg-transparent px-3 py-[0.7rem] text-[0.95rem] text-ink outline-none placeholder:text-gray-400"
                />
            </div>

            {open && (
                <div className="absolute left-0 z-50 mt-2 w-full min-w-72 animate-fade-in overflow-hidden rounded-2xl bg-card shadow-xl ring-1 ring-gray-200">
                    <label className="flex items-center gap-2 border-b border-gray-200 px-3">
                        <HiMagnifyingGlass className="size-4 shrink-0 text-gray-400" aria-hidden="true" />
                        <span className="sr-only">Search countries</span>
                        <input
                            ref={searchRef}
                            value={query}
                            onChange={(event) => {
                                setQuery(event.target.value);
                                setActive(0);
                            }}
                            onKeyDown={onSearchKey}
                            role="combobox"
                            aria-expanded="true"
                            aria-controls={listId}
                            aria-activedescendant={filtered[active] ? `${listId}-${filtered[active].code}` : undefined}
                            placeholder="Search country or code"
                            className="h-11 w-full bg-transparent text-sm text-ink outline-none placeholder:text-gray-400"
                        />
                    </label>
                    <ul ref={listRef} id={listId} role="listbox" aria-label="Countries" className="max-h-64 overflow-auto p-1.5">
                        {filtered.length === 0 && <li className="px-3 py-6 text-center text-sm text-gray-500">No country matches “{query}”</li>}
                        {filtered.map((c, index) => (
                            <li
                                key={c.code}
                                id={`${listId}-${c.code}`}
                                data-index={index}
                                role="option"
                                aria-selected={c.code === country}
                                onPointerEnter={() => setActive(index)}
                                onClick={() => choose(c)}
                                className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-sm ${index === active ? "bg-brand-50 text-ink" : "text-gray-700"} ${c.code === country ? "font-semibold" : ""}`}
                            >
                                <Flag code={c.code} />
                                <span className="flex-1 truncate">{c.name}</span>
                                <span className="shrink-0 tabular-nums text-gray-500">{c.dial}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}
