'use client'

import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { CheckCircle2, Download, Loader2, ArrowRight } from 'lucide-react'
import { motion } from 'framer-motion'
import { getCheckoutSession } from '@/app/actions/checkout'
import { useTranslations } from 'next-intl'
import { PendingEntitlements } from '@/features/checkout/components/pending-entitlements.client'

export default function CheckoutSuccessPage() {
  const searchParams = useSearchParams()
  const transactionId = searchParams.get('id')
  const [loading, setLoading] = useState(true)
  const [order, setOrder] = useState<any>(null)
  const t = useTranslations('checkout.successPage')

  useEffect(() => {
    if (transactionId) {
      const getCookie = (name: string) => {
        if (typeof document === 'undefined') return undefined;
        const value = `; ${document.cookie}`;
        const parts = value.split(`; ${name}=`);
        if (parts.length === 2) return parts.pop()?.split(';').shift();
        return undefined;
      };
      const envParam = searchParams.get('env');
      const isLive = envParam === 'test' ? false : (getCookie('solifyn_is_live') !== 'false');
      getCheckoutSession(transactionId, isLive).then(res => {
        setOrder(res)
        setLoading(false)
      })
    } else {
      setLoading(false)
    }
  }, [transactionId, searchParams])

  const date = order?.createdAt
    ? new Date(order.createdAt).toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })
    : new Date().toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });

  const formatPrice = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'USD',
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-zinc-400" />
      </div>
    )
  }

  if (!order || order.error) {
    return (
      <div className="min-h-screen bg-zinc-50 text-zinc-900 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-zinc-200/80 rounded-2xl p-8 shadow-sm text-center space-y-4">
          <p className="text-zinc-500">{t('notFound')}</p>
          <button
            onClick={() => window.location.href = '/dashboard'}
            className="px-4 py-2 bg-zinc-950 hover:bg-zinc-850 text-white rounded-lg transition-all text-sm font-medium"
          >
            {t('goToDashboard')}
          </button>
        </div>
      </div>
    )
  }

  const displayId = transactionId || 'N/A';
  const productName = order?.product?.name || order?.productName || t('fallbackProduct');
  const price = order?.price || 0;
  const currency = order?.currency || 'USD';
  const storeName = order?.storeName || 'Merchant';

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(228,228,231,0.4),transparent_60%)] pointer-events-none" />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-[120px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-md w-full bg-white border border-zinc-200 rounded-2xl p-8 shadow-sm relative z-10 space-y-6"
      >
        {/* Header Icon & Title */}
        <div className="flex flex-col items-center text-center space-y-3">
          {searchParams.get('env') === 'test' && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 dark:bg-amber-900/20 border border-amber-300 dark:border-amber-700/50 text-amber-700 dark:text-amber-500 text-xs rounded-full">
              <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
              {t('sandboxTestMode')}
            </div>
          )}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.15, type: 'spring', stiffness: 200, damping: 20 }}
            className="w-12 h-12 bg-emerald-500/10 text-emerald-600 rounded-full flex items-center justify-center border border-emerald-500/20"
          >
            <CheckCircle2 className="w-6 h-6" />
          </motion.div>
          <div className="space-y-1">
            <h2 className="text-2xl font-semibold tracking-tight text-zinc-900">{t('title')}</h2>
            <p className="text-zinc-500 text-sm">{storeName}</p>
          </div>
        </div>

        {searchParams.get('env') === 'test' && (
          <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-xs text-amber-800 dark:text-amber-400 flex flex-col items-center gap-1 text-center">
            <span className="font-semibold">{t('sandboxSuccessTitle')}</span>
            <span>{t('sandboxSuccessDesc')}</span>
          </div>
        )}

        {/* Pending Entitlements */}
        <PendingEntitlements grants={order.entitlementGrants} />

        {/* Order Details list */}
        <div className="border-t border-b border-zinc-200 py-4 space-y-3.5 text-sm">
          <div className="flex justify-between">
            <span className="text-zinc-500">{t('orderSummary')}</span>
            <span className="font-mono text-zinc-800 select-all text-xs max-w-[180px] truncate">{displayId}</span>
          </div>
          {order.customerEmail && (
            <div className="flex justify-between">
              <span className="text-zinc-500">{t('customerEmailLabel')}</span>
              <span className="text-zinc-700">{order.customerEmail}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-zinc-500">{t('statusLabel')}</span>
            <span className="text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full text-xs font-medium border border-emerald-100">
              {t('statusSuccessful')}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-zinc-500">{t('dateLabel')}</span>
            <span className="text-zinc-700">{date}</span>
          </div>
        </div>

        {/* Product details card */}
        <div className="bg-zinc-50 border border-zinc-150 rounded-xl p-4 flex items-center justify-between">
          <div className="space-y-1">
            <h4 className="font-medium text-zinc-800 text-sm truncate max-w-[240px]">{productName}</h4>
            <p className="text-zinc-500 text-xs">{t('qtyLabel')}: 1</p>
          </div>
          <span className="font-semibold text-zinc-900 text-sm">{formatPrice(price, currency)}</span>
        </div>

        {/* Total Price summary */}
        <div className="space-y-2.5 text-sm">
          <div className="flex justify-between">
            <span className="text-zinc-500">{t('subtotal')}</span>
            <span className="text-zinc-700">{formatPrice(price, currency)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-zinc-500">{t('vat')}</span>
            <span className="text-zinc-700">{formatPrice(0, currency)}</span>
          </div>
          <div className="flex justify-between border-t border-zinc-200 pt-3 mt-1">
            <span className="font-medium text-zinc-700">{t('total')}</span>
            <span className="font-semibold text-zinc-900 text-base">{formatPrice(price, currency)}</span>
          </div>
        </div>

        {/* CTAs */}
        <div className="space-y-3 pt-2">
          <button
            onClick={() => {
              if (order?.paymentId) {
                window.open(`/transactions/payments/${order.paymentId}/print`, '_blank')
              } else {
                window.print()
              }
            }}
            className="w-full flex items-center justify-center gap-2 bg-zinc-900 hover:bg-zinc-800 text-white py-2.5 rounded-lg font-medium text-sm transition-all active:scale-[0.98] shadow-sm"
          >
            <Download className="w-4 h-4" />
            {t('downloadInvoice')}
          </button>

          <button
            onClick={() => window.location.href = '/'}
            className="w-full flex items-center justify-center gap-1.5 text-zinc-500 hover:text-zinc-850 py-2 text-sm font-medium transition-all group"
          >
            {t('goToDashboard')}
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>
      </motion.div>
    </div>
  )
}
