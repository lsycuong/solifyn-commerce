"use client";

import { ReactNode } from "react";
import { Grid } from "../ui/GridPattern";
import { Wordmark } from "../ui/Wordmark";
import { AuthSidebar } from "./AuthSidebar";
import { cn } from "@/lib/utils";
import { Link } from "@/i18n/routing";
import { useLocale } from "next-intl";
import { LanguageMenu } from "./Header/language-menu.client";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";
import { FooterDisclaimer } from "./FooterDisclaimer";

export function AuthLayout({ children }: { children: ReactNode }) {
  const currentLocale = useLocale();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleThemeToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    const isToDark = theme === "light";
    const newTheme = isToDark ? "dark" : "light";
    if (!document.startViewTransition) {
      setTheme(newTheme);
      return;
    }
    const transitionClass = isToDark ? 'theme-transition-to-dark' : 'theme-transition-to-light';
    document.documentElement.classList.add(transitionClass);
    const transition = document.startViewTransition(() => setTheme(newTheme));
    transition.finished.finally(() => document.documentElement.classList.remove(transitionClass));
  };

  return (
    <div className="relative grid h-screen w-full grid-cols-1 min-[900px]:grid-cols-2 overflow-hidden bg-white dark:bg-zinc-950 font-sans antialiased">
      {/* Left: Main auth content */}
      <div className="relative flex flex-col justify-between h-full w-full overflow-y-auto">
        {/* Grid & Blurs Background */}
        <div className="absolute inset-0 isolate overflow-hidden bg-white dark:bg-zinc-950 pointer-events-none">
          {/* Grid pattern overlay */}
          <div
            className={cn(
              "absolute inset-y-0 left-1/2 w-[1200px] -translate-x-1/2",
              "[mask-composite:intersect] [mask-image:linear-gradient(black,transparent_320px),linear-gradient(90deg,transparent,black_5%,black_95%,transparent)]",
            )}
          >
            <Grid
              cellSize={60}
              patternOffset={[0.75, 0]}
              className="text-neutral-200/60 dark:text-zinc-800/40"
            />
          </div>

          {/* Glowing Top Gradient */}
          {[...Array(2)].map((_, idx) => (
            <div
              key={idx}
              className={cn(
                "absolute left-1/2 top-6 size-[80px] -translate-x-1/2 -translate-y-1/2 scale-x-[1.6]",
                idx === 0 ? "mix-blend-overlay" : "opacity-10 dark:opacity-5",
              )}
            >
              {[...Array(idx === 0 ? 2 : 1)].map((_, innerIdx) => (
                <div
                  key={innerIdx}
                  className="absolute -inset-16 mix-blend-overlay blur-[50px] saturate-[2] bg-[conic-gradient(from_90deg,#F00_5deg,#EAB308_63deg,#5CFF80_115deg,#1E00FF_170deg,#855AFC_220deg,#3A8BFD_286deg,#F00_360deg)]"
                />
              ))}
            </div>
          ))}
        </div>

        {/* Wordmark Absolute Header Logo & Language/Theme controls */}
        <div className="relative w-full flex items-center justify-end px-6 lg:px-8 py-6 z-30">
          <div className="flex items-center gap-2">
            <LanguageMenu currentLocale={currentLocale} />
            <button onClick={handleThemeToggle} className="group h-11 w-11 lg:h-auto lg:w-auto flex items-center justify-center lg:p-2 cursor-pointer text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-200 bg-zinc-100 dark:bg-zinc-200/[0.05] hover:bg-zinc-100 dark:hover:bg-white/[0.06] rounded-md transition-all border border-transparent hover:border-zinc-300 dark:hover:border-white/10">
              {mounted && theme === "dark" ? (
                <Sun className="w-4.5 h-4.5 transition-transform duration-500 group-hover:rotate-[360deg]" />
              ) : (
                <Moon className="w-4.5 h-4.5 transition-transform duration-1000 group-hover:rotate-[360deg]" />
              )}
            </button>
          </div>

          <div className="absolute left-1/2 -translate-x-1/2">
            <Link href="/">
              <Wordmark className="h-8" />
            </Link>
          </div>
        </div>

        {/* Dynamic centered main content (the forms) */}
        <div className="relative flex flex-col items-center justify-center grow px-4 py-8 z-10 w-full">
          {children}
        </div>

        {/* Footer Terms & Privacy */}
        <FooterDisclaimer />
      </div>

      <AuthSidebar />
    </div>
  );
}
