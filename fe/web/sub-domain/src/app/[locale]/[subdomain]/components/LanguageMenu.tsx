'use client';

import { ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useRef, useEffect } from "react";
import { useRouter, usePathname } from '@/i18n/routing';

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
  const router = useRouter();
  const pathname = usePathname();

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
      router.push(pathname, { locale: lang });
    }
    setIsOpen(false);
  };

  const activeLang = LANGUAGES.find((l) => l.code === currentLocale) || LANGUAGES[0];

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center cursor-pointer gap-1.5 px-3 py-2 bg-gray-200/70 dark:bg-zinc-800/70 rounded-lg text-zinc-800 dark:text-zinc-200 hover:bg-gray-300/80 dark:hover:bg-zinc-700/80 transition-all text-xs select-none"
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
            animate={{ opacity: 1, y: -4, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 bottom-full mb-2 min-w-[160px] w-max max-h-[250px] overflow-y-auto bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg p-1 shadow-xl z-50"
            onMouseLeave={() => setHoveredLang(null)}
          >
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                type="button"
                onMouseEnter={() => setHoveredLang(lang.code)}
                onClick={() => handleLanguageChange(lang.code)}
                className={`w-full cursor-pointer flex items-center gap-2.5 px-3 py-1.5 rounded-md text-start transition-all text-xs whitespace-nowrap ${(hoveredLang ? hoveredLang === lang.code : currentLocale === lang.code)
                  ? 'text-zinc-900 dark:text-zinc-200 bg-zinc-100 dark:bg-zinc-800/80'
                  : 'text-zinc-600 dark:text-zinc-400'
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
