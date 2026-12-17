'use client'

import { useState } from 'react'
import { Tag, X, Loader2 } from 'lucide-react'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { useTranslations } from 'next-intl'

interface DiscountSectionProps {
  businessId: string
  currentDiscount?: {
    code: string
    type: string
    amount: number
  } | null
}

export default function DiscountSection({ businessId, currentDiscount }: DiscountSectionProps) {
  const t = useTranslations('checkout.discount')
  const [isExpanding, setIsExpanding] = useState(false)
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const searchParams = useSearchParams()
  const pathname = usePathname()

  const handleApply = async () => {
    if (!code) return
    setLoading(true)
    setError(null)

    try {
      const isTestRoute = pathname.includes('/checkout/test')
      const apiUrl = isTestRoute
        ? (process.env.NEXT_PUBLIC_API_URL_TEST || 'http://localhost:8000')
        : (process.env.NEXT_PUBLIC_API_URL_LIVE || 'http://localhost:8000')
      const requestUrl = `${apiUrl}/discounts/validate?code=${code}&businessId=${businessId}`;
      console.log('[DiscountSection] Sending validation request:', {
        apiUrl,
        isTestRoute,
        code,
        businessId,
        requestUrl
      });
      const res = await fetch(requestUrl)
      console.log('[DiscountSection] Response status:', res.status);
      const data = await res.json()
      console.log('[DiscountSection] Response data:', data);

      if (data.valid) {
        const params = new URLSearchParams(searchParams.toString())
        params.set('discount', code.toUpperCase())
        router.push(`${pathname}?${params.toString()}`)
        setIsExpanding(false)
        setCode('')
      } else {
        // Map backend message to i18n key
        const msg = data.message || ''
        if (msg.includes('expired')) {
          setError(t('errorExpired'))
        } else if (msg.includes('usage limit')) {
          setError(t('errorUsageLimit'))
        } else {
          setError(t('errorInvalid'))
        }
      }
    } catch (err) {
      setError(t('validateError'))
    } finally {
      setLoading(false)
    }
  }

  const handleRemove = () => {
    const params = new URLSearchParams(searchParams.toString())
    params.delete('discount')
    router.push(`${pathname}?${params.toString()}`)
  }

  return (
    <div className="">
      <AnimatePresence mode="wait">
        {currentDiscount ? (
          <motion.div
            key="applied"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex mb-2 items-center justify-between p-2 bg-emerald-50/50 dark:bg-emerald-500/5 border border-emerald-100/80 dark:border-emerald-500/20 rounded-lg"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-100 dark:bg-emerald-500/20 rounded-md">
                <Tag className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div className="flex flex-col">
                <span className=" text-emerald-700 dark:text-emerald-400  leading-none mb-1">
                  {currentDiscount.code}
                </span>
                <span className=" text-emerald-600/60 dark:text-emerald-400/50 ">
                  {t('applied')}
                </span>
              </div>
            </div>
            <button
              onClick={handleRemove}
              className="p-2 hover:bg-emerald-100 dark:hover:bg-emerald-500/20 rounded-xl transition-all text-emerald-600 dark:text-emerald-400 active:scale-90"
            >
              <X className="w-4.5 h-4.5" />
            </button>
          </motion.div>
        ) : !isExpanding ? (
          <div
            key="trigger"
            className="flex items-center justify-between py-2  group"
          >
            <div className="flex flex-col">
              <span className=" text-zinc-900 dark:text-zinc-200">{t('promoCode')}</span>
              <span className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400">{t('subtitle')}</span>
            </div>
            <button
              onClick={() => setIsExpanding(true)}
              className="px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-md text-zinc-900 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-white/5 hover:border-zinc-400 dark:hover:border-zinc-600 transition-all active:scale-[0.97]"
            >
              {t('addCode')}
            </button>
          </div>
        ) : (
          <div
            key="input"
            className="py-3"
          >
            <div className="relative group">
              {/* Subtle outer glow on focus */}
              <div className="absolute -inset-[1px] rounded-lg opacity-0 group-focus-within:opacity-100 transition-opacity duration-300" />

              <div className="relative flex items-center border border-zinc-200 dark:border-zinc-700 rounded-xl overflow-hidden transition-all duration-300 py-1 px-1.5">
                <div className="pl-3 flex items-center text-zinc-400 group-focus-within:text-zinc-900 dark:group-focus-within:text-zinc-200 transition-colors">
                  <Tag className="w-4 h-4" />
                </div>

                <input
                  type="text"
                  placeholder={t('placeholder')}
                  className="flex-1 px-3 py-2.5 bg-transparent  focus:outline-none placeholder:normal-case placeholder:text-zinc-400 placeholder:"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleApply()}
                  autoFocus
                />

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => { setIsExpanding(false); setError(null); }}
                    className="px-2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-all"
                    title={t('cancel')}
                  >
                    <X className="w-4.5 h-4.5" />
                  </button>
                  <button
                    onClick={handleApply}
                    disabled={loading || !code}
                    className="px-3 py-1.5  border-l border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-200 hover:text-zinc-600 dark:hover:text-zinc-400 disabled:cursor-not-allowed transition-all flex items-center gap-1.5"
                  >
                    {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : t('apply')}
                  </button>
                </div>
              </div>

              {error && (
                <motion.div
                  initial={{ opacity: 0, x: -4 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-center gap-1.5 mt-2 ml-1"
                >
                  <div className="w-1 h-1 rounded-full bg-red-500" />
                  <p className=" text-red-500 tracking-tight">
                    {error}
                  </p>
                </motion.div>
              )}
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
