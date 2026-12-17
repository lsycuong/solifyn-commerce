'use client';

import { ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useRef, useEffect } from "react";

interface Language {
  code: string;
  name: string;
  flag: string;
}

const LANGUAGES: Language[] = [
  { code: 'en', name: 'English', flag: 'https://flagcdn.com/us.svg' },
  { code: 'ar', name: 'العربية', flag: 'https://flagcdn.com/sa.svg' },
  { code: 'de', name: 'Deutsch', flag: 'https://flagcdn.com/de.svg' },
  { code: 'es', name: 'Español', flag: 'https://flagcdn.com/mx.svg' },
  { code: 'fr', name: 'Français', flag: 'https://flagcdn.com/fr.svg' },
  { code: 'id', name: 'Bahasa Indonesia', flag: 'https://flagcdn.com/id.svg' },
  { code: 'nl', name: 'Nederlands', flag: 'https://flagcdn.com/nl.svg' },
  { code: 'pt-BR', name: 'Português (Brasil)', flag: 'https://flagcdn.com/br.svg' },
  { code: 'sv', name: 'Svenska', flag: 'https://flagcdn.com/se.svg' },
  { code: 'th', name: 'ไทย', flag: 'https://flagcdn.com/th.svg' },
  { code: 'zh-CN', name: '简体中文', flag: 'https://flagcdn.com/cn.svg' },
  { code: 'zh-HK', name: '繁體中文', flag: 'https://flagcdn.com/hk.svg' },
];

interface LanguageMenuProps {
  currentLocale: string;
}

export function LanguageMenu({ currentLocale }: LanguageMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [hoveredLang, setHoveredLang] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLanguageChange = (lang: string) => {
    if (typeof window !== 'undefined') {
      document.cookie = `NEXT_LOCALE=${lang}; path=/; max-age=31536000`;
      window.location.reload();
    }
    setIsOpen(false);
  };

  const activeLang = LANGUAGES.find((l) => l.code === currentLocale) || LANGUAGES[0];

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center cursor-pointer gap-1.5 h-11 px-2.5 lg:h-auto lg:py-1.5 bg-zinc-100 dark:bg-zinc-200/[0.05] hover:bg-zinc-100 dark:hover:bg-white/[0.06] border border-transparent hover:border-zinc-300 dark:hover:border-white/10 rounded-md text-zinc-600 dark:text-zinc-300 transition-all"
      >
        <img
          src={activeLang.flag}
          alt={activeLang.name}
          className="w-7 h-5 object-cover rounded-sm shrink-0"
        />
        <ChevronDown className={`w-3 h-3 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute right-0 mt-2 min-w-[160px] w-max max-h-[300px] overflow-y-auto bg-white dark:bg-[#111] border border-zinc-300 dark:border-white/10 rounded-lg p-1 shadow-lg z-50"
            onMouseLeave={() => setHoveredLang(null)}
          >
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                onMouseEnter={() => setHoveredLang(lang.code)}
                onClick={() => handleLanguageChange(lang.code)}
                className={`w-full cursor-pointer flex items-center gap-2.5 px-3 py-1.5 rounded-md text-start transition-all whitespace-nowrap ${(hoveredLang ? hoveredLang === lang.code : currentLocale === lang.code)
                  ? 'text-zinc-900 dark:text-zinc-200 bg-zinc-200 dark:bg-zinc-200/10'
                  : 'text-zinc-600 dark:text-zinc-300'
                  }`}
              >
                <img
                  src={lang.flag}
                  alt={lang.name}
                  className="w-7 h-5 object-cover rounded-sm shrink-0"
                />
                <span className="font-medium">{lang.name}</span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
