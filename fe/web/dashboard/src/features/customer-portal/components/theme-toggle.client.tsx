"use client";

import { useTheme } from "next-themes";
import { Sun, Moon } from "lucide-react";
import { useEffect, useState } from "react";

export function ThemeToggle() {
    const { theme, setTheme } = useTheme();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    const handleThemeToggle = () => {
        const isToDark = theme === "light";
        const newTheme = isToDark ? "dark" : "light";

        // @ts-ignore
        if (!document.startViewTransition) {
            setTheme(newTheme);
            return;
        }

        const transitionClass = isToDark ? 'theme-transition-to-dark' : 'theme-transition-to-light';
        document.documentElement.classList.add(transitionClass);

        // @ts-ignore
        const transition = document.startViewTransition(() => setTheme(newTheme));

        transition.finished.finally(() => {
            document.documentElement.classList.remove(transitionClass);
        });
    };

    if (!mounted) return <div className="w-9 h-9" />;

    return (
        <button
            onClick={handleThemeToggle}
            className="group p-2 cursor-pointer text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-200 bg-zinc-100 dark:bg-zinc-200/[0.05] hover:bg-zinc-100 dark:hover:bg-white/[0.06] rounded-md transition-all border border-transparent hover:border-zinc-300 dark:hover:border-white/10"
            aria-label="Toggle theme"
        >
            {theme === 'dark' ? (
                <Sun className="w-4.5 h-4.5 transition-transform duration-500 group-hover:rotate-[360deg]" />
            ) : (
                <Moon className="w-4.5 h-4.5 transition-transform duration-1000 group-hover:rotate-[360deg]" />
            )}
        </button>
    );
}
