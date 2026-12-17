'use client';

import { Search, ChevronRight, Home, Package, ArrowLeftRight, Banknote } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";

interface SearchItem {
  icon: any;
  parent: string | null;
  label: string;
  subtitle: string;
  href: string;
}

interface HeaderSearchProps {
  isOpen: boolean;
  onClose: () => void;
  tNav: (key: string) => string;
  LinkComponent: any;
}

export function HeaderSearch({ isOpen, onClose, tNav, LinkComponent }: HeaderSearchProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);

  const navigationItems: SearchItem[] = [
    { icon: Home, parent: null, label: tNav('home'), subtitle: tNav('dashboardDesc'), href: '/' },
    { icon: Package, parent: tNav('products'), label: tNav('productsSub.product'), subtitle: tNav('productsDesc'), href: '/products' },
    { icon: Package, parent: tNav('storefront'), label: tNav('storefrontSub.edit'), subtitle: tNav('storefrontDesc'), href: '/manage-store' },
    { icon: ArrowLeftRight, parent: tNav('transactions'), label: tNav('transactionsSub.payments'), subtitle: tNav('paymentsDesc'), href: '/transactions/payments' },
    { icon: Banknote, parent: tNav('sales'), label: tNav('salesSub.customers'), subtitle: tNav('customersDesc'), href: '/sales/customers' },
  ];

  const filteredItems = navigationItems.filter(item =>
    (item.parent && item.parent.toLowerCase().includes(searchQuery.toLowerCase())) ||
    item.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.subtitle.toLowerCase().includes(searchQuery.toLowerCase())
  );

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((idx) => (idx + 1) % filteredItems.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((idx) => (idx - 1 + filteredItems.length) % filteredItems.length);
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (filteredItems[selectedIndex]) {
          const href = filteredItems[selectedIndex].href;
          window.location.href = href;
          onClose();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, filteredItems, selectedIndex, onClose]);

  useEffect(() => {
    if (isOpen) {
      setSearchQuery("");
      setSelectedIndex(0);
    }
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh] px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-zinc-950/40 backdrop-blur-[6px]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            className="relative w-full max-w-3xl bg-white dark:bg-[#0c0c0c] rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.2)] border border-zinc-200 dark:border-white/[0.1] overflow-hidden"
          >
            <div className="p-4 flex items-center gap-4 border-b border-zinc-200 dark:border-white/[0.08]">
              <Search className="w-4.5 h-4.5 text-zinc-400" />
              <input
                autoFocus
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSelectedIndex(0);
                }}
                placeholder={tNav('startTyping') || "Start typing to search..."}
                className="flex-1 bg-transparent border-none focus:outline-none text-zinc-900 dark:text-zinc-200 font-light placeholder:text-zinc-400"
              />
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-4 py-5 scrollbar-hide">
              <div className="space-y-8">
                <div>
                  <div className="px-3 text-zinc-400 mb-2">
                    {tNav('quickNavigation') || "Quick Navigation"}
                  </div>
                  <div className="space-y-1">
                    {filteredItems.map((item, idx) => (
                      <div
                        key={idx}
                        onMouseEnter={() => setSelectedIndex(idx)}
                        className="w-full"
                      >
                        <LinkComponent
                          href={item.href}
                          onClick={onClose}
                          className={`w-full flex items-center gap-4 px-2 py-3 rounded-lg text-left transition-all group ${selectedIndex === idx ? 'bg-zinc-100 dark:bg-zinc-200/[0.05]' : ''}`}
                        >
                          <div className={`w-10 h-10 rounded-lg border border-zinc-200 dark:border-white/[0.08] flex items-center justify-center shrink-0 transition-colors ${selectedIndex === idx ? 'bg-white dark:bg-black' : 'bg-zinc-100 dark:bg-zinc-200/[0.05]'}`}>
                            <item.icon className="w-5 h-5 text-zinc-600 dark:text-zinc-300" />
                          </div>
                          <div className="flex flex-col overflow-hidden">
                            <div className="text-zinc-800 dark:text-zinc-200 leading-tight flex items-center gap-1">
                              {item.parent && (
                                <>
                                  <span className="opacity-80">{item.parent}</span>
                                  <ChevronRight className="w-3 h-3 opacity-60 shrink-0" />
                                </>
                              )}
                              <span>{item.label}</span>
                            </div>
                            <span className="text-zinc-400 truncate">{item.subtitle}</span>
                          </div>
                        </LinkComponent>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
