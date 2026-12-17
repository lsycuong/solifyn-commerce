"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

interface LegalLayoutProps {
  children: React.ReactNode;
}

export const LEGAL_LINKS = [
  { label: "Terms of Service", href: "/terms-of-service" },
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Buyer Terms", href: "/buyer-terms" },
  { label: "Seller Terms", href: "/seller-terms" },
  { label: "Earnings Terms", href: "/earnings-terms" },
  { label: "Developer Terms", href: "/developer-terms" },
  { label: "Community Guidelines", href: "/community-guidelines" },
  { label: "Prohibited Products & Services", href: "/prohibited-products-and-services" },
  { label: "Youth Safety Policy", href: "/youth-safety-policy" },
];

export default function LegalLayout({ children }: LegalLayoutProps) {
  const pathname = usePathname();
  const mobileNavRef = useRef<HTMLDivElement>(null);

  // Auto-scroll the active item into view in the mobile horizontal scrollbar
  useEffect(() => {
    if (!mobileNavRef.current) return;
    const activeLink = mobileNavRef.current.querySelector('[data-active="true"]');
    if (activeLink) {
      const containerWidth = mobileNavRef.current.offsetWidth;
      const linkLeft = (activeLink as HTMLElement).offsetLeft;
      const linkWidth = (activeLink as HTMLElement).offsetWidth;
      mobileNavRef.current.scrollTo({
        left: linkLeft - containerWidth / 2 + linkWidth / 2,
        behavior: "smooth",
      });
    }
  }, [pathname]);

  return (
    <div className="w-full bg-white min-h-screen">
      {/* Mobile Sticky Navigation (visible on < md screens, sticky below main header) */}
      <div className="md:hidden sticky top-14 z-40 bg-white/90 backdrop-blur-md border-b border-zinc-200/50">
        <div className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-white via-white/80 to-transparent pointer-events-none z-10" />
        <div
          ref={mobileNavRef}
          className="flex gap-5 overflow-x-auto scrollbar-none px-6 py-4 select-none scroll-smooth"
        >
          {LEGAL_LINKS.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                data-active={isActive}
                className={cn(
                  "text-sm tracking-tight shrink-0 transition-colors py-0.5 relative",
                  isActive
                    ? "text-zinc-950 font-medium -mb-[18px] pb-[16px]"
                    : "text-zinc-600 hover:text-zinc-900 font-medium"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </div>
        <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-white via-white/80 to-transparent pointer-events-none z-10" />
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12 md:py-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-16 items-start">

          {/* Desktop Sticky Sidebar (visible on >= md screens) */}
          <aside className="hidden md:block md:col-span-4 lg:col-span-3 h-fit sticky top-24 pr-4">
            <h2 className="text-3xl text-zinc-900 mb-6 font-medium">
              Legal
            </h2>
            <nav className="flex flex-col gap-1">
              {LEGAL_LINKS.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      "text-sm px-4 py-2.5 rounded-lg transition-all border border-transparent text-left block w-full relative",
                      isActive
                        ? "text-zinc-950 font-medium shadow-[0_1px_2px_rgba(0,0,0,0.01)]"
                        : "text-zinc-600 hover:text-zinc-950 hover:bg-gray-50"
                    )}
                  >
                    {isActive && (
                      <span className="absolute left-0 top-1/4 bottom-1/4 w-[3px] rounded-r bg-zinc-950" />
                    )}
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          </aside>

          {/* Content Area */}
          <main className="col-span-1 md:col-span-8 lg:col-span-9 max-w-4xl">
            {children}
          </main>

        </div>
      </div>
    </div>
  );
}
