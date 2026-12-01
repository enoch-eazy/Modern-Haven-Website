"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { HiChevronLeft, HiChevronRight, HiOutlineCalendarDays } from "react-icons/hi2";
import Listbox from "./Listbox";
import { useDismiss } from "./useDismiss";

// Dates are plain "YYYY-MM-DD" strings in and out (same as <input type="date">), and all maths is
// done in UTC so a timezone can never shift the chosen day.

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

const pad = (n: number) => String(n).padStart(2, "0");
const toIso = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;
const parseIso = (iso?: string) => {
    const match = iso?.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    return match ? { y: Number(match[1]), m: Number(match[2]) - 1, d: Number(match[3]) } : null;
};
const daysIn = (y: number, m: number) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
/** Monday-first weekday index (0 = Monday). */
const weekday = (y: number, m: number, d: number) => (new Date(Date.UTC(y, m, d)).getUTCDay() + 6) % 7;
const addDays = (iso: string, days: number) => {
    const p = parseIso(iso)!;
    const date = new Date(Date.UTC(p.y, p.m, p.d + days));
    return toIso(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
};
const clampIso = (iso: string, min?: string, max?: string) => (min && iso < min ? min : max && iso > max ? max : iso);

export function formatLongDate(iso: string) {
    const p = parseIso(iso);
    return p ? `${p.d} ${MONTHS[p.m]} ${p.y}` : "";
}

interface DatePickerProps {
    id?: string;
    value: string;
    onChange: (value: string) => void;
    min?: string;
    max?: string;
    placeholder?: string;
    invalid?: boolean;
    "aria-describedby"?: string;
}

export default function DatePicker({ id, value, onChange, min, max, placeholder = "Select a date", invalid, ...aria }: DatePickerProps) {
    const autoId = useId();
    const dialogId = `${autoId}-dialog`;
    const rootRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const gridRef = useRef<HTMLDivElement>(null);
    const [open, setOpen] = useState(false);

    // The day that has keyboard focus inside the calendar; its month is the one on screen.
    const today = new Date();
    const fallback = clampIso(toIso(today.getFullYear(), today.getMonth(), today.getDate()), min, max);
    const [focused, setFocused] = useState(() => (parseIso(value) ? value : fallback));
    const view = parseIso(focused)!;

    const close = useCallback(() => setOpen(false), []);
    useDismiss(rootRef, open, close);

    const openCalendar = () => {
        setFocused(parseIso(value) ? value : fallback);
        setOpen(true);
    };

    // Move keyboard focus to the focused day whenever it changes while open.
    useEffect(() => {
        if (open) gridRef.current?.querySelector<HTMLButtonElement>(`[data-date="${focused}"]`)?.focus({ preventScroll: true });
    }, [open, focused]);

    const select = (iso: string) => {
        onChange(iso);
        setOpen(false);
        triggerRef.current?.focus();
    };

    const isDisabled = (iso: string) => Boolean((min && iso < min) || (max && iso > max));

    const goToMonth = (y: number, m: number) => {
        const normalized = new Date(Date.UTC(y, m, 1));
        const ny = normalized.getUTCFullYear();
        const nm = normalized.getUTCMonth();
        setFocused(clampIso(toIso(ny, nm, Math.min(view.d, daysIn(ny, nm))), min, max));
    };

    const onGridKeyDown = (event: React.KeyboardEvent) => {
        const moves: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
        if (event.key in moves) {
            event.preventDefault();
            setFocused((current) => clampIso(addDays(current, moves[event.key]), min, max));
        } else if (event.key === "PageUp" || event.key === "PageDown") {
            event.preventDefault();
            const step = event.key === "PageUp" ? -1 : 1;
            if (event.shiftKey) goToMonth(view.y + step, view.m);
            else goToMonth(view.y, view.m + step);
        } else if (event.key === "Home") {
            event.preventDefault();
            setFocused(clampIso(toIso(view.y, view.m, 1), min, max));
        } else if (event.key === "End") {
            event.preventDefault();
            setFocused(clampIso(toIso(view.y, view.m, daysIn(view.y, view.m)), min, max));
        }
    };

    const minYear = parseIso(min)?.y ?? today.getFullYear() - 100;
    const maxYear = parseIso(max)?.y ?? today.getFullYear() + 10;
    const yearOptions = useMemo(
        () => Array.from({ length: maxYear - minYear + 1 }, (_, i) => String(maxYear - i)).map((y) => ({ value: y, label: y })),
        [minYear, maxYear],
    );
    const monthOptions = MONTHS.map((label, i) => ({ value: String(i), label }));

    const prevMonthDisabled = Boolean(min && toIso(view.y, view.m, 1) <= min);
    const nextMonthDisabled = Boolean(max && toIso(view.y, view.m, daysIn(view.y, view.m)) >= max);

    const leading = weekday(view.y, view.m, 1);
    const cells: (string | null)[] = [
        ...Array.from({ length: leading }, () => null),
        ...Array.from({ length: daysIn(view.y, view.m) }, (_, i) => toIso(view.y, view.m, i + 1)),
    ];
    const todayIso = toIso(today.getFullYear(), today.getMonth(), today.getDate());

    return (
        <div ref={rootRef} className="relative">
            <button
                ref={triggerRef}
                id={id}
                type="button"
                aria-haspopup="dialog"
                aria-expanded={open}
                aria-controls={open ? dialogId : undefined}
                aria-invalid={invalid || undefined}
                onClick={() => (open ? setOpen(false) : openCalendar())}
                onKeyDown={(event) => {
                    if (event.key === "ArrowDown" && !open) {
                        event.preventDefault();
                        openCalendar();
                    }
                }}
                {...aria}
                className="input-field flex cursor-pointer items-center justify-between gap-2 text-left"
            >
                <span className={value ? "" : "text-gray-400"}>{value ? formatLongDate(value) : placeholder}</span>
                <HiOutlineCalendarDays className="size-5 shrink-0 text-gray-500" aria-hidden="true" />
            </button>

            {open && (
                <div
                    id={dialogId}
                    role="dialog"
                    aria-modal="false"
                    aria-label="Choose a date"
                    className="absolute left-0 z-50 mt-2 w-[19.5rem] max-w-[calc(100vw-2rem)] animate-fade-in rounded-3xl bg-card p-4 shadow-2xl ring-1 ring-gray-200"
                >
                    <div className="flex items-center gap-1.5">
                        <button
                            type="button"
                            onClick={() => goToMonth(view.y, view.m - 1)}
                            disabled={prevMonthDisabled}
                            aria-label="Previous month"
                            className="grid size-9 shrink-0 place-items-center rounded-full text-gray-700 hover:bg-gray-100 disabled:opacity-30"
                        >
                            <HiChevronLeft className="size-4" />
                        </button>
                        <div className="grid flex-1 grid-cols-[1fr_5.5rem] gap-1.5">
                            <Listbox
                                aria-label="Month"
                                options={monthOptions}
                                value={String(view.m)}
                                onChange={(m) => goToMonth(view.y, Number(m))}
                                className="flex h-9 w-full items-center justify-between gap-1 rounded-full bg-gray-100 px-3 text-sm font-semibold text-ink hover:bg-gray-200"
                                menuClassName="w-40"
                            />
                            <Listbox
                                aria-label="Year"
                                options={yearOptions}
                                value={String(view.y)}
                                onChange={(y) => goToMonth(Number(y), view.m)}
                                className="flex h-9 w-full items-center justify-between gap-1 rounded-full bg-gray-100 px-3 text-sm font-semibold text-ink hover:bg-gray-200"
                                menuClassName="w-28"
                            />
                        </div>
                        <button
                            type="button"
                            onClick={() => goToMonth(view.y, view.m + 1)}
                            disabled={nextMonthDisabled}
                            aria-label="Next month"
                            className="grid size-9 shrink-0 place-items-center rounded-full text-gray-700 hover:bg-gray-100 disabled:opacity-30"
                        >
                            <HiChevronRight className="size-4" />
                        </button>
                    </div>

                    <div className="mt-4 grid grid-cols-7 text-center font-mono text-[0.65rem] font-medium uppercase tracking-wider text-gray-500" aria-hidden="true">
                        {WEEKDAYS.map((day) => <span key={day} className="py-1">{day}</span>)}
                    </div>
                    <div ref={gridRef} role="grid" aria-label={`${MONTHS[view.m]} ${view.y}`} onKeyDown={onGridKeyDown} className="mt-1 grid grid-cols-7 gap-0.5">
                        {cells.map((iso, i) => {
                            if (!iso) return <span key={`blank-${i}`} />;
                            const disabled = isDisabled(iso);
                            const selected = iso === value;
                            return (
                                <button
                                    key={iso}
                                    type="button"
                                    role="gridcell"
                                    data-date={iso}
                                    tabIndex={iso === focused ? 0 : -1}
                                    disabled={disabled}
                                    aria-selected={selected}
                                    aria-label={formatLongDate(iso)}
                                    aria-current={iso === todayIso ? "date" : undefined}
                                    onClick={() => select(iso)}
                                    onKeyDown={(event) => {
                                        if (event.key === "Enter" || event.key === " ") {
                                            event.preventDefault();
                                            select(iso);
                                        }
                                    }}
                                    className={`grid aspect-square place-items-center rounded-full text-sm transition-colors disabled:cursor-not-allowed disabled:text-gray-300 ${
                                        selected
                                            ? "bg-volt-400 font-semibold text-white"
                                            : iso === todayIso
                                              ? "font-semibold text-brand-700 ring-1 ring-brand-200 hover:bg-brand-50"
                                              : "text-gray-800 hover:bg-brand-50"
                                    }`}
                                >
                                    {Number(iso.slice(8))}
                                </button>
                            );
                        })}
                    </div>
                    <p className="mt-3 text-center text-xs text-gray-500">Use the month and year menus to jump quickly.</p>
                </div>
            )}
        </div>
    );
}
