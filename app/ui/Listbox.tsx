"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { HiCheck, HiChevronDown } from "react-icons/hi2";
import { useDismiss } from "./useDismiss";

export interface ListboxOption<T extends string = string> {
    value: T;
    label: string;
    /** Extra text shown on the right of the option, e.g. a price. */
    hint?: string;
}

interface ListboxProps<T extends string> {
    options: ListboxOption<T>[];
    value: T | "";
    onChange: (value: T) => void;
    placeholder?: string;
    id?: string;
    disabled?: boolean;
    invalid?: boolean;
    "aria-label"?: string;
    "aria-labelledby"?: string;
    "aria-describedby"?: string;
    /** Classes for the trigger button. Defaults to the standard form field look. */
    className?: string;
    /** Width of the menu relative to the trigger. */
    menuClassName?: string;
    /** Which edge of the trigger the menu lines up with. */
    align?: "left" | "right";
}

/**
 * Themed replacement for <select>: a button that opens a list of options.
 * Keyboard: Enter/Space/Arrow keys open it, arrows move, Enter selects, Escape closes,
 * and typing a letter jumps to the next option starting with it.
 */
export default function Listbox<T extends string>({
    options,
    value,
    onChange,
    placeholder = "Select…",
    id,
    disabled,
    invalid,
    className,
    menuClassName = "w-full min-w-48",
    align = "left",
    ...aria
}: ListboxProps<T>) {
    const autoId = useId();
    const buttonId = id ?? `${autoId}-button`;
    const listId = `${autoId}-list`;
    const rootRef = useRef<HTMLDivElement>(null);
    const listRef = useRef<HTMLUListElement>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState(0);

    const selectedIndex = options.findIndex((option) => option.value === value);
    const selected = options[selectedIndex];

    const close = useCallback(() => setOpen(false), []);
    useDismiss(rootRef, open, close);

    const openMenu = (index = selectedIndex) => {
        if (disabled || options.length === 0) return;
        setActive(Math.max(0, index));
        setOpen(true);
    };

    const choose = (index: number) => {
        const option = options[index];
        if (!option) return;
        onChange(option.value);
        setOpen(false);
        buttonRef.current?.focus();
    };

    // Keep the highlighted option in view (long lists such as years scroll).
    useEffect(() => {
        if (!open) return;
        listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
    }, [open, active]);

    const onKeyDown = (event: React.KeyboardEvent) => {
        const last = options.length - 1;
        if (!open) {
            if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
                event.preventDefault();
                openMenu();
            }
            return;
        }
        switch (event.key) {
            case "ArrowDown":
                event.preventDefault();
                setActive((i) => Math.min(last, i + 1));
                break;
            case "ArrowUp":
                event.preventDefault();
                setActive((i) => Math.max(0, i - 1));
                break;
            case "Home":
                event.preventDefault();
                setActive(0);
                break;
            case "End":
                event.preventDefault();
                setActive(last);
                break;
            case "Enter":
            case " ":
                event.preventDefault();
                choose(active);
                break;
            case "Tab":
                setOpen(false);
                break;
            default:
                if (event.key.length === 1 && /\S/.test(event.key)) {
                    const key = event.key.toLowerCase();
                    const order = [...options.slice(active + 1), ...options.slice(0, active + 1)];
                    const match = order.find((option) => option.label.toLowerCase().startsWith(key));
                    if (match) setActive(options.indexOf(match));
                }
        }
    };

    return (
        <div ref={rootRef} className="relative">
            <button
                ref={buttonRef}
                id={buttonId}
                type="button"
                disabled={disabled}
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-controls={open ? listId : undefined}
                aria-activedescendant={open ? `${listId}-${active}` : undefined}
                aria-invalid={invalid || undefined}
                onClick={() => (open ? setOpen(false) : openMenu())}
                onKeyDown={onKeyDown}
                {...aria}
                className={`${className ?? "input-field flex items-center justify-between gap-2 text-left"} cursor-pointer disabled:cursor-not-allowed disabled:opacity-60`}
            >
                <span className={`truncate ${selected ? "" : "text-gray-400"}`}>{selected?.label ?? placeholder}</span>
                <HiChevronDown className={`size-4 shrink-0 text-gray-500 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
            </button>

            {open && (
                <ul
                    ref={listRef}
                    id={listId}
                    role="listbox"
                    tabIndex={-1}
                    aria-labelledby={buttonId}
                    className={`absolute ${align === "right" ? "right-0" : "left-0"} z-50 mt-2 max-h-64 animate-fade-in overflow-auto rounded-2xl bg-card p-1.5 shadow-xl ring-1 ring-gray-200 ${menuClassName}`}
                >
                    {options.map((option, index) => {
                        const isSelected = option.value === value;
                        return (
                            <li
                                key={option.value}
                                id={`${listId}-${index}`}
                                data-index={index}
                                role="option"
                                aria-selected={isSelected}
                                onPointerEnter={() => setActive(index)}
                                onClick={() => choose(index)}
                                className={`flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2.5 text-sm ${
                                    index === active ? "bg-brand-50 text-ink" : "text-gray-700"
                                } ${isSelected ? "font-semibold" : ""}`}
                            >
                                <span className="flex-1 truncate">{option.label}</span>
                                {option.hint && <span className="shrink-0 text-xs text-gray-500">{option.hint}</span>}
                                <HiCheck className={`size-4 shrink-0 text-brand-600 ${isSelected ? "" : "invisible"}`} aria-hidden="true" />
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}
