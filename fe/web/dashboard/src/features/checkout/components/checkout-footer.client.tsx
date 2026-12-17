'use client'

import { useState, useEffect, useRef } from 'react'
import { ChevronDown, Copy, Check, Sun, Moon, Monitor, Globe } from 'lucide-react'
import { useTheme } from 'next-themes'
import { useParams, usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { useTranslations } from 'next-intl'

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

export default function CheckoutFooter({ showTestCard = true }: { showTestCard?: boolean }) {
  const t = useTranslations('checkout.footer')
  const [isOpen, setIsOpen] = useState(false)
  const [isLangOpen, setIsLangOpen] = useState(false)
  const [hoveredLang, setHoveredLang] = useState<string | null>(null)
  const langMenuRef = useRef<HTMLDivElement>(null)
  const [activeTab, setActiveTab] = useState<'success' | 'failure'>('success')
  const [copied, setCopied] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false)
  const { theme, setTheme } = useTheme()
  const params = useParams()
  const pathname = usePathname()

  const currentLocale = (params.locale as string) || 'en';
  const activeLang = LANGUAGES.find((l) => l.code === currentLocale) || LANGUAGES[0];

  // Prevent hydration mismatch
  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(event.target as Node)) {
        setIsLangOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopied(id)
    setTimeout(() => setCopied(null), 2000)
  }

  const changeLanguage = (newLocale: string) => {
    if (typeof window !== 'undefined') {
      document.cookie = `NEXT_LOCALE=${newLocale}; path=/; max-age=31536000`;

      const currentPath = pathname;
      if (params.locale && currentPath.includes(`/${params.locale}`)) {
        const newPath = currentPath.replace(`/${params.locale}`, `/${newLocale}`);
        window.location.href = newPath;
      } else {
        window.location.reload();
      }
    }
  }

  const handleThemeChange = (newTheme: string) => {
    if (!mounted || theme === newTheme) return;

    if (!document.startViewTransition) {
      setTheme(newTheme);
      return;
    }

    const isToDark = newTheme === 'dark';
    const transitionClass = isToDark ? 'theme-transition-to-dark' : 'theme-transition-to-light';

    document.documentElement.classList.add(transitionClass);
    const transition = document.startViewTransition(() => setTheme(newTheme));

    transition.finished.finally(() => {
      document.documentElement.classList.remove(transitionClass);
    });
  };

  const testCards = {
    success: {
      number: '4242 4242 4242 4242',
      expiry: '06/32',
      cvv: '123'
    },
    failure: {
      number: '4000 0000 0000 0002',
      expiry: '12/30',
      cvv: '999'
    }
  }

  if (!mounted) {
    return <div className="mt-auto pt-12 h-20" />;
  }

  return (
    <div className="mt-auto pt-12 space-y-6 animate-in fade-in duration-1000 delay-300">
      {/* Test Card Info */}
      {showTestCard && (
        <div className="border border-zinc-200 dark:border-zinc-600/50 rounded-xl overflow-hidden bg-white dark:bg-[#1A1A1A] transition-all">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="w-full flex items-center justify-between p-4 text-left transition-colors"
          >
            <div>
              <span className="block  text-zinc-900 dark:text-zinc-200">
                {t('testCard')} <span className="text-zinc-600 dark:text-zinc-400 dark:text-zinc-400 ">({t('documentation')})</span>
              </span>
              <span className="block  text-zinc-600 dark:text-zinc-400 dark:text-zinc-400 mt-1">{t('subtitle')}</span>
            </div>
            <ChevronDown className={`w-4 h-4 text-zinc-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
          </button>

          <AnimatePresence>
            {isOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3, ease: 'easeInOut' }}
                className="overflow-hidden"
              >
                <div className="p-5 pt-0 space-y-6">
                  {/* Tabs */}
                  <div className="flex border-b border-zinc-100 dark:border-zinc-600/50">
                    <button
                      onClick={() => setActiveTab('success')}
                      className={`pb-3  transition-colors relative ${activeTab === 'success'
                        ? 'text-zinc-900 dark:text-zinc-200'
                        : 'text-zinc-400 hover:text-zinc-600'
                        }`}
                    >
                      {t('success')}
                      {activeTab === 'success' && <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-lime-400" />}
                    </button>
                    <button
                      onClick={() => setActiveTab('failure')}
                      className={`pb-3 ml-8  transition-colors relative ${activeTab === 'failure'
                        ? 'text-zinc-900 dark:text-zinc-200'
                        : 'text-zinc-400 hover:text-zinc-600'
                        }`}
                    >
                      {t('failure')}
                      {activeTab === 'failure' && <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-lime-400" />}
                    </button>
                  </div>

                  {/* Card Details Box */}
                  <div className="p-6 rounded-xl border border-zinc-200 dark:border-zinc-600/50 space-y-6">
                    <div className="flex justify-between items-start">
                      <span className=" text-zinc-900 dark:text-zinc-200">
                        {activeTab === 'success' ? t('successCard') : t('failureCard')}
                      </span>
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-center justify-between group">
                        <span className=" tracking-wider text-zinc-600 dark:text-zinc-300">
                          {testCards[activeTab].number}
                        </span>
                        <button
                          onClick={() => copyToClipboard(testCards[activeTab].number, 'number')}
                          className="p-1.5 transition-colors opacity-0 group-hover:opacity-100"
                        >
                          {copied === 'number' ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4 text-zinc-400" />}
                        </button>
                      </div>

                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-3 group">
                          <span className="text-zinc-400">{t('expiry')}</span>
                          <span className=" text-zinc-600 dark:text-zinc-300">
                            {testCards[activeTab].expiry}
                          </span>
                          <button
                            onClick={() => copyToClipboard(testCards[activeTab].expiry, 'expiry')}
                            className="p-1 transition-colors opacity-0 group-hover:opacity-100"
                          >
                            {copied === 'expiry' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5 text-zinc-400" />}
                          </button>
                        </div>

                        <div className="flex items-center gap-3 group">
                          <span className="text-zinc-400">{t('cvv')}</span>
                          <span className=" text-zinc-600 dark:text-zinc-300">
                            {testCards[activeTab].cvv}
                          </span>
                          <button
                            onClick={() => copyToClipboard(testCards[activeTab].cvv, 'cvv')}
                            className="p-1 transition-colors opacity-0 group-hover:opacity-100"
                          >
                            {copied === 'cvv' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5 text-zinc-400" />}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Selectors */}
      <div className="flex items-center gap-4">
        {/* Language Selector */}
        <div className="relative" ref={langMenuRef}>
          <button
            onClick={() => setIsLangOpen(!isLangOpen)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 border border-zinc-200 dark:border-zinc-800 rounded-lg bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <img
              src={activeLang.flag}
              alt={activeLang.name}
              className="w-8 h-5.5 object-cover rounded-sm shrink-0"
            />
            <ChevronDown className={`w-3 h-3 text-zinc-400 transition-transform ${isLangOpen ? 'rotate-180' : ''}`} />
          </button>

          <AnimatePresence>
            {isLangOpen && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="absolute bottom-full left-0 mb-2 min-w-[160px] w-max max-h-[250px] overflow-y-auto bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-1 shadow-xl z-50"
                onMouseLeave={() => setHoveredLang(null)}
              >
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    type="button"
                    onMouseEnter={() => setHoveredLang(lang.code)}
                    onClick={() => { changeLanguage(lang.code); setIsLangOpen(false); }}
                    className={`w-full cursor-pointer flex items-center gap-2.5 px-3 py-1.5 rounded-md text-start transition-all text-xs whitespace-nowrap ${(hoveredLang ? hoveredLang === lang.code : currentLocale === lang.code)
                      ? 'text-zinc-900 dark:text-zinc-200 bg-zinc-100 dark:bg-zinc-800'
                      : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800/50'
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

        {/* Theme Toggle */}
        <div className="flex items-center border border-zinc-200 dark:border-zinc-800 rounded-lg bg-white dark:bg-zinc-900 p-1 ">
          <button
            onClick={() => handleThemeChange('light')}
            className={`p-1.5 rounded-md transition-colors ${theme === 'light' ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-200' : 'text-zinc-400 hover:text-zinc-600'}`}
          >
            <Sun className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleThemeChange('system')}
            className={`p-1.5 rounded-md transition-colors ${theme === 'system' ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-200' : 'text-zinc-400 hover:text-zinc-600'}`}
          >
            <Monitor className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleThemeChange('dark')}
            className={`p-1.5 rounded-md transition-colors ${theme === 'dark' ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-200' : 'text-zinc-400 hover:text-zinc-600'}`}
          >
            <Moon className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
