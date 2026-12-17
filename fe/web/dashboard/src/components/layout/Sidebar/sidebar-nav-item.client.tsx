'use client';

import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight } from "lucide-react";

interface NavItemProps {
  href: string;
  icon: any;
  label: string;
  hasDropdown?: boolean;
  dropKey?: string;
  subItems?: { label: string; href?: string; target?: string }[];
  isOpen?: boolean;
  toggleMenu?: (key: string) => void;
  pathname: string;
  isCollapsed?: boolean;
  LinkComponent: any;
  activeOn?: string[];
  onClick?: () => void;
}

export function NavItem({
  href,
  icon: Icon,
  label,
  hasDropdown = false,
  dropKey,
  subItems = [],
  isOpen,
  toggleMenu,
  pathname,
  isCollapsed = false,
  LinkComponent,
  activeOn = [],
  onClick,
}: NavItemProps) {
  const NavLink = LinkComponent;
  const cleanPathname = pathname.replace(/^\/[a-z]{2}(-[a-zA-Z]{2})?(?=\/|$)/, "") || "/";

  const isCustomActive = activeOn.some((path: string) => cleanPathname.startsWith(path));
  const isParentActive = (href !== "#" && (cleanPathname === href || (href !== '/' && cleanPathname.startsWith(href + '/') && (!subItems.some((other: any) => other.href && other.href !== href && other.href.length > href.length && cleanPathname.startsWith(other.href)))))) || isCustomActive;
  const isAnySubActive = subItems.some((item: any) => {
    return (item.href && (cleanPathname === item.href || (item.href !== '/' && cleanPathname.startsWith(item.href + '/') && (!subItems.some((other: any) => other.href && other.href !== item.href && other.href.length > item.href.length && cleanPathname.startsWith(other.href))))));
  });
  const active = isParentActive || isAnySubActive;

  return (
    <div className={`flex flex-col relative ${isCollapsed ? "group my-1.5" : ""}`}>
      <div onClick={() => (hasDropdown && dropKey) ? toggleMenu?.(dropKey) : null} className="flex flex-col">
        {hasDropdown ? (
          <div className={`group relative flex items-center justify-between cursor-pointer transition-all duration-200 ${isCollapsed
            ? "justify-center w-full h-10"
            : `px-3 py-[7px] rounded-md ${active
              ? "text-gray-600 dark:text-gray-100"
              : "text-gray-500 dark:text-gray-400 dark:hover:text-gray-300 hover:bg-gray-100/70 dark:hover:bg-white/[0.04]"
            }`
            }`}>
            {active && <span className="absolute ltr:left-0 rtl:right-0 top-1/2 -translate-y-1/2 w-[2.5px] h-4 rounded-full bg-gray-500 dark:bg-gray-400 z-10" />}
            {isCollapsed ? (
              <div className={`w-10 h-10 rounded-md flex items-center justify-center transition-all ${active
                ? "text-gray-700 dark:text-gray-300 bg-gray-100/50 dark:bg-zinc-200/[0.04]"
                : "text-gray-500 dark:text-gray-400 hover:bg-gray-100/70 dark:hover:bg-white/[0.04]"
                }`}>
                {Icon && <Icon className="w-[18px] h-[18px]" />}
              </div>
            ) : (
              <>
                <div className={`flex items-center ${active ? "ltr:pl-1 rtl:pr-1" : ""}`}>
                  {Icon && (
                    <Icon className={`w-[18px] h-[18px] shrink-0 transition-colors duration-200 ${active
                      ? "text-gray-700 dark:text-gray-300"
                      : "text-gray-500 dark:text-gray-400 group-hover:scale-110 transition-transform duration-500 ease-out dark:group-hover:text-gray-300"
                      } ltr:mr-2.5 rtl:ml-2.5`}
                    />
                  )}
                  <span className="tracking-[-0.01em] group-hover:scale-102 transition-transform duration-500 ease-out">{label}</span>
                </div>
                <ChevronRight className={`w-4 h-4 text-gray-400 transition-transform duration-500 ease-out ${isOpen ? "rotate-90" : ""}`} />
              </>
            )}
          </div>
        ) : (
          <NavLink href={href} onClick={onClick} className={`group relative flex items-center justify-between transition-all duration-200 ${isCollapsed
            ? "justify-center w-full h-10"
            : `px-3 py-[7px] rounded-md ${active
              ? "text-gray-600 dark:text-gray-100"
              : "text-gray-500 dark:text-gray-400 dark:hover:text-gray-300 hover:bg-gray-100/70 dark:hover:bg-white/[0.04]"
            }`
            }`}>
            {active && <span className="absolute ltr:left-0 rtl:right-0 top-1/2 -translate-y-1/2 w-[2.5px] h-4 rounded-full bg-gray-500 dark:bg-gray-400 z-10" />}
            {isCollapsed ? (
              <div className={`w-10 h-10 rounded-md flex items-center justify-center transition-all ${active
                ? "text-gray-700 dark:text-gray-300 bg-gray-100/50 dark:bg-zinc-200/[0.04]"
                : "text-gray-500 dark:text-gray-400 hover:bg-gray-100/70 dark:hover:bg-white/[0.04]"
                }`}>
                {Icon && <Icon className="w-[18px] h-[18px]" />}
              </div>
            ) : (
              <div className={`flex items-center ${active ? "ltr:pl-1 rtl:pr-1" : ""}`}>
                {Icon && (
                  <Icon className={`w-[18px] h-[18px] shrink-0 transition-colors duration-200 ${active
                    ? "text-gray-700 dark:text-gray-300"
                    : "text-gray-500 dark:text-gray-400 group-hover:scale-110 transition-transform duration-500 ease-out dark:group-hover:text-gray-300"
                    } ltr:mr-2.5 rtl:ml-2.5`}
                  />
                )}
                <span className="tracking-[-0.01em] group-hover:scale-102 transition-transform duration-500 ease-out">{label}</span>
              </div>
            )}
          </NavLink>
        )}
      </div>

      <AnimatePresence initial={false}>
        {hasDropdown && isOpen && !isCollapsed && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            className="overflow-hidden"
          >
            <div className="ltr:ml-[23px] rtl:mr-[23px] mt-1 mb-2 space-y-1 ltr:border-l rtl:border-r border-gray-300 dark:border-white/20 relative">
              {subItems.map((item, idx) => {
                const href = item.href;
                if (!href) return null;

                const isSubActive = cleanPathname === href || (
                  href !== '/' &&
                  cleanPathname.startsWith(href + '/') &&
                  !subItems.some((other: any) =>
                    other.href &&
                    other.href !== href &&
                    other.href.length > href.length &&
                    cleanPathname.startsWith(other.href)
                  )
                );
                return (
                  <motion.div
                    key={idx}
                    initial={{ x: -10, opacity: 0, filter: "blur(4px)" }}
                    animate={{ x: 0, opacity: 1, filter: "blur(0px)" }}
                    transition={{
                      type: "spring",
                      stiffness: 150,
                      damping: 10,
                      delay: idx * 0.05,
                    }}
                  >
                    <NavLink
                      href={href}
                      onClick={onClick}
                      target={item.target}
                      className={`group/subitem relative flex items-center pr-3 py-1 text-xs transition-all duration-300 ${isSubActive
                        ? "text-gray-900 dark:text-gray-100 "
                        : "text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 "
                        }`}
                    >
                      <div className="absolute ltr:left-0 rtl:right-0 top-1/2 -translate-y-1/2 w-4 h-[1px] bg-gray-300 dark:bg-gray-500" />
                      <div className={`ltr:ml-4 rtl:mr-4 px-3 py-1.5 rounded-lg flex-1 transition-all ${isSubActive
                        ? "bg-gray-100 dark:bg-zinc-200/10"
                        : "group-hover/subitem:bg-gray-200/50 dark:group-hover/subitem:bg-white/5"
                        }`}>
                        {item.label}
                      </div>
                    </NavLink>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Collapsed Hover Dropdown Card */}
      {isCollapsed && hasDropdown && subItems.length > 0 && (
        <div className="absolute left-full top-0 pl-2.5 z-[9999] opacity-0 scale-95 -translate-x-2 pointer-events-none group-hover:opacity-100 group-hover:scale-100 group-hover:translate-x-0 group-hover:pointer-events-auto transition-all duration-300 ease-out origin-left delay-[150ms] group-hover:delay-[0ms]">
          <div className="w-52 bg-white dark:bg-[#111111] border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-2xl flex flex-col overflow-hidden backdrop-blur-md">
            <div className="flex items-center gap-2.5 px-3 py-2 text-gray-800 dark:text-gray-200 border-b border-zinc-200 dark:border-zinc-800 select-none">
              {Icon && <Icon className="w-4.5 h-4.5 text-gray-500 dark:text-gray-400 shrink-0" />}
              <span className="text-[13px]">{label}</span>
            </div>
            <div className="flex flex-col px-1.5 py-1.5 space-y-0.5">
              {subItems.map((item, idx) => {
                const isSubActive = item.href && (cleanPathname === item.href || (item.href !== '/' && cleanPathname.startsWith(item.href + '/')));
                return (
                  <NavLink
                    key={idx}
                    href={item.href}
                    onClick={onClick}
                    target={item.target}
                    className={`flex items-center px-3 py-2 text-[13px] rounded-lg transition-all duration-200 ${isSubActive
                      ? "text-gray-900 dark:text-gray-100 bg-gray-100 dark:bg-zinc-200/10 "
                      : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-50 dark:hover:bg-white/5"
                      }`}
                  >
                    {item.label}
                  </NavLink>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Collapsed Hover Tooltip */}
      {isCollapsed && !hasDropdown && (
        <div className="absolute left-full top-1/2 -translate-y-1/2 pl-2.5 z-[9999] opacity-0 scale-95 -translate-x-2 pointer-events-none group-hover:opacity-100 group-hover:scale-100 group-hover:translate-x-0 group-hover:pointer-events-auto transition-all duration-300 ease-out origin-left flex items-center delay-[150ms] group-hover:delay-[0ms]">
          <div className="relative px-3 py-1.5 bg-white dark:bg-[#111111] text-gray-800 dark:text-gray-200 border border-zinc-200 dark:border-zinc-800 text-[13px] rounded-lg whitespace-nowrap shadow-xl flex items-center">
            <div className="absolute right-full top-1/2 -translate-y-1/2 -mr-1.5 w-2 h-2 rotate-45 bg-white dark:bg-[#0c0c0e] border-l border-b border-gray-200 dark:border-gray-800/80" />
            {label}
          </div>
        </div>
      )}
    </div>
  );
}
