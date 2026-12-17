'use client'

import { useState, useRef, useEffect } from 'react'
import { ChevronDown, Search, AlertCircle } from 'lucide-react'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { CURRENCIES } from '@/lib/currencies'
import { useTranslations } from 'next-intl'

const currencies = CURRENCIES.map(c => c.code.toLowerCase())

export default function CurrencySelector({ productCurrency }: { productCurrency?: string }) {
  const t = useTranslations('checkout.currency')
  const [isOpen, setIsOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [showTooltip, setShowTooltip] = useState(false)
  const tooltipTimeout = useRef<NodeJS.Timeout | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const router = useRouter()
  const searchParams = useSearchParams()
  const pathname = usePathname()

  // Default to product's currency if no ?currency= param is set
  const defaultCurrency = (productCurrency || 'usd').toLowerCase()
  const currentCurrency = searchParams.get('currency') || defaultCurrency

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSelect = (currency: string) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set('currency', currency)
    router.push(`${pathname}?${params.toString()}`)
    setIsOpen(false)
  }

  const handleMouseEnter = () => {
    if (tooltipTimeout.current) clearTimeout(tooltipTimeout.current)
    setShowTooltip(true)
  }

  const handleMouseLeave = () => {
    tooltipTimeout.current = setTimeout(() => setShowTooltip(false), 300)
  }

  const filteredCurrencies = currencies.filter(c =>
    c.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="relative flex items-center gap-2" ref={containerRef}>
      <div className="relative flex items-center">
        <div
          className="mr-3 cursor-help text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors"
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
        >
          <AlertCircle className="w-4 h-4" />
        </div>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-1 px-3 py-1.5 bg-white dark:bg-[#1A1A1A] border border-zinc-300 dark:border-zinc-700 rounded-lg text-xs text-zinc-900 dark:text-zinc-200 transition-all hover:bg-zinc-100 dark:hover:bg-zinc-800"
        >
          <span>{t('convert')}</span>
          <span className="">{currentCurrency}</span>
          <ChevronDown className={`w-3 h-3 text-zinc-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </button>

        <AnimatePresence>
          {showTooltip && (
            <motion.div
              initial={{ opacity: 0, y: -5, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -5, scale: 0.95 }}
              className="absolute top-full border border-zinc-300 dark:border-zinc-700 right-0 mt-2.5 w-72 p-4 bg-white dark:bg-black backdrop-blur-md text-zinc-200 leading-relaxed rounded-xl shadow-xl z-[110]"
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
            >
              <div className=" mb-1.5 flex items-center gap-2 text-zinc-900 dark:text-zinc-200">
                <AlertCircle className="w-3.5 h-3.5 text-zinc-900 dark:text-zinc-200" /> {t('alert')}
              </div>
              <p className="text-zinc-600 dark:text-zinc-300 ">
                {t('tooltip')}
              </p>
              {/* Arrow */}
              <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-white dark:bg-black border-t border-l border-zinc-300 dark:border-zinc-700 rotate-45" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute top-full right-0 mt-2 w-64 bg-white dark:bg-[#1A1A1A] border border-zinc-200 dark:border-zinc-700 rounded-xl shadow-xl z-[100] overflow-hidden"
          >
            <div className="p-3 border-b border-zinc-100 dark:border-zinc-800">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400" />
                <input
                  type="text"
                  placeholder={t('search')}
                  className="w-full pl-8 pr-3 py-1.5 bg-zinc-50 dark:bg-zinc-950 border-none rounded-lg focus:ring-1 focus:ring-zinc-400 outline-none"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  autoFocus
                />
              </div>
            </div>

            <div className="max-h-64 overflow-y-auto p-2 grid grid-cols-2 gap-1 custom-scrollbar">
              {filteredCurrencies.map((currency) => (
                <button
                  key={currency}
                  onClick={() => handleSelect(currency)}
                  className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs  transition-colors ${currentCurrency === currency
                    ? 'bg-zinc-900 text-zinc-200 dark:bg-zinc-200 dark:text-zinc-900'
                    : 'hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300'
                    }`}
                >
                  <span className="uppercase">{currency}</span>
                  {currentCurrency === currency && <div className="w-1.5 h-1.5 rounded-full bg-lime-400" />}
                </button>
              ))}
              {filteredCurrencies.length === 0 && (
                <div className="col-span-2 py-4 text-center text-zinc-400 text-xs">
                  {t('noCurrency')}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
