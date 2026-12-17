"use client";

import { cn } from "@/lib/utils";

interface ToggleSwitchProps {
    checked: boolean;
    onChange: (val: boolean) => void;
    disabled?: boolean;
    id: string;
}

export default function ToggleSwitch({
    checked,
    onChange,
    disabled,
    id,
}: ToggleSwitchProps) {
    return (
        <button
            id={id}
            role="switch"
            aria-checked={checked}
            onClick={() => !disabled && onChange(!checked)}
            disabled={disabled}
            className={cn(
                "relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out outline-none focus:ring-2 focus:ring-zinc-500/20 shadow-inner",
                checked ? "bg-emerald-500" : "bg-zinc-200 dark:bg-zinc-700",
                disabled && "opacity-50 cursor-not-allowed"
            )}
        >
            <span
                className={cn(
                    "pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out",
                    checked ? "translate-x-4" : "translate-x-0"
                )}
            />
        </button>
    );
}
