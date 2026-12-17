"use client";

import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";

interface BackButtonProps {
    fallbackUrl?: string;
    className?: string;
    iconClassName?: string;
    children?: React.ReactNode;
}

export function BackButton({
    fallbackUrl,
    className = "w-10 h-10 rounded-lg bg-white dark:bg-[#111] border border-zinc-200 dark:border-white/10 flex items-center justify-center text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 transition-all transform active:scale-95 shrink-0",
    iconClassName = "w-5 h-5",
    children
}: BackButtonProps) {
    const router = useRouter();

    const handleBack = () => {
        // If there's history, go back
        if (typeof window !== "undefined" && window.history.length > 1) {
            router.back();
        } else if (fallbackUrl) {
            // Otherwise go to fallback
            router.push(fallbackUrl);
        }
    };

    return (
        <button
            onClick={handleBack}
            className={className}
            type="button"
        >
            <ChevronLeft className={iconClassName} />
            {children}
        </button>
    );
}
