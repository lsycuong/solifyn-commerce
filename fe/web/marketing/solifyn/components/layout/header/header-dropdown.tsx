"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";

interface NavItem {
  id: string;
  label: string;
  hasDropdown: boolean;
  href?: string;
}

export default function HeaderDropdown({
  featuresPanel,
  developersPanel,
  resourcesPanel,
}: {
  featuresPanel: React.ReactNode;
  developersPanel: React.ReactNode;
  resourcesPanel: React.ReactNode;
}) {
  const navItems: NavItem[] = [
    { id: "features", label: "Features", hasDropdown: true },
    { id: "developers", label: "Developers", hasDropdown: true },
    { id: "resources", label: "Resources", hasDropdown: true },
    { id: "pricing", label: "Pricing", hasDropdown: false, href: "/pricing" },
  ];

  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [dropdownHeight, setDropdownHeight] = useState<number>(0);
  const [dropdownWidth, setDropdownWidth] = useState<number>(1012);
  const [panelWidths, setPanelWidths] = useState<{ [key: string]: number }>({
    features: 1012,
    developers: 1012,
    resources: 1012,
  });
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const prevActiveMenuRef = useRef<string | null>(null);

  const featuresRef = useRef<HTMLDivElement>(null);
  const developersRef = useRef<HTMLDivElement>(null);
  const resourcesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    prevActiveMenuRef.current = activeMenu;
  }, [activeMenu]);

  const isTransitionEnabled =
    activeMenu !== null &&
    prevActiveMenuRef.current !== null &&
    navItems.find((n) => n.id === activeMenu)?.hasDropdown &&
    navItems.find((n) => n.id === prevActiveMenuRef.current)?.hasDropdown;


  useEffect(() => {
    const handleResize = () => {
      const widths = {
        features: featuresRef.current?.firstElementChild?.scrollWidth || 1012,
        developers: developersRef.current?.firstElementChild?.scrollWidth || 1012,
        resources: resourcesRef.current?.firstElementChild?.scrollWidth || 1012,
      };

      const heights = {
        features: featuresRef.current?.firstElementChild?.scrollHeight || 0,
        developers: developersRef.current?.firstElementChild?.scrollHeight || 0,
        resources: resourcesRef.current?.firstElementChild?.scrollHeight || 0,
      };

      setPanelWidths((prev) => {
        if (
          prev.features === widths.features &&
          prev.developers === widths.developers &&
          prev.resources === widths.resources
        ) {
          return prev;
        }
        return widths;
      });

      if (!activeMenu) {
        setDropdownHeight(0);
        return;
      }

      let currentHeight = 0;
      let currentWidth = 1012;
      if (activeMenu === "features") {
        currentHeight = heights.features;
        currentWidth = widths.features;
      } else if (activeMenu === "developers") {
        currentHeight = heights.developers;
        currentWidth = widths.developers;
      } else if (activeMenu === "resources") {
        currentHeight = heights.resources;
        currentWidth = widths.resources;
      }
      setDropdownHeight(currentHeight);
      setDropdownWidth(currentWidth);
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [activeMenu]);

  const handleMouseEnter = (menuId: string) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setActiveMenu(menuId);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setActiveMenu(null);
    }, 120);
  };

  return (
    <div className="contents" onMouseLeave={handleMouseLeave}>
      {/* NAVIGATION BAR */}
      <nav className="hidden lg:flex items-center gap-1 absolute left-1/2 -translate-x-1/2 h-full">
        {navItems.map((item) => {
          const content = (
            <div
              className={`px-3.5 py-1.5 rounded-md text-sm cursor-pointer transition-colors flex items-center gap-1
                ${activeMenu === item.id ? "bg-zinc-100 text-zinc-900" : "text-zinc-905"}
              `}
              onMouseEnter={() => handleMouseEnter(item.id)}
            >
              {item.label}
              {item.hasDropdown && (
                <ChevronDown
                  className={`w-3.5 h-3.5 text-zinc-400 transition-transform duration-200 ${
                    activeMenu === item.id ? "rotate-180 text-zinc-800" : ""
                  }`}
                  strokeWidth={2.5}
                />
              )}
            </div>
          );

          return item.href ? (
            <Link key={item.id} href={item.href} onMouseEnter={handleMouseLeave}>
              {content}
            </Link>
          ) : (
            <div key={item.id}>{content}</div>
          );
        })}
      </nav>

      {/* DROPDOWN BOX */}
      <div
        onMouseEnter={() => {
          if (timeoutRef.current) clearTimeout(timeoutRef.current);
        }}
        onMouseLeave={handleMouseLeave}
        style={{
          height: dropdownHeight ? `${dropdownHeight + 8}px` : "0px",
          width: dropdownWidth ? `${dropdownWidth}px` : "1012px",
        }}
        className={`hidden lg:block absolute top-full left-1/2 -translate-x-1/2 pt-2 origin-top transition-all duration-300 ease-out
          ${activeMenu && navItems.find((n) => n.id === activeMenu)?.hasDropdown
            ? "opacity-100 translate-y-0 scale-100 pointer-events-auto"
            : "opacity-0 -translate-y-2 scale-98 pointer-events-none"
          }
        `}
      >
        <div className="w-full h-full bg-white rounded-2xl border border-zinc-200/80 shadow-[0_20px_40px_rgba(0,0,0,0.04)] overflow-hidden">
          <div
            className={`flex items-start ${
              isTransitionEnabled ? "transition-transform duration-300 ease-out" : "transition-none"
            }`}
            style={{
              width: `${panelWidths.features + panelWidths.developers + panelWidths.resources}px`,
              transform:
                activeMenu === "features"
                  ? "translateX(0px)"
                  : activeMenu === "developers"
                    ? `translateX(-${panelWidths.features}px)`
                    : activeMenu === "resources"
                      ? `translateX(-${panelWidths.features + panelWidths.developers}px)`
                      : "translateX(0px)",
            }}
          >
            <div ref={featuresRef} style={{ width: `${panelWidths.features}px` }} className="shrink-0">
              {featuresPanel}
            </div>
            <div ref={developersRef} style={{ width: `${panelWidths.developers}px` }} className="shrink-0">
              {developersPanel}
            </div>
            <div ref={resourcesRef} style={{ width: `${panelWidths.resources}px` }} className="shrink-0">
              {resourcesPanel}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
