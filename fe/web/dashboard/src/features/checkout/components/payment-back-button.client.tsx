'use client'

import { useState } from 'react'
import { ChevronLeft } from 'lucide-react'
import { ConfirmModal } from '@/components/ui/ConfirmModal'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'

export function PaymentBackButton() {
  const t = useTranslations('checkout.back')
  const [showModal, setShowModal] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()
  const pathname = usePathname()

  const handleGoBack = () => {
    const params = new URLSearchParams(searchParams.toString())
    params.delete('checkout_id')
    params.delete('step')
    router.push(`${pathname}?${params.toString()}`, { scroll: false })
    setShowModal(false)
  }

  return (
    <>
      <button
        onClick={() => setShowModal(true)}
        className="p-2 rounded-full transition-colors text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 -ml-2"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>
      <ConfirmModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onConfirm={handleGoBack}
        title={t('title')}
        description={t('description')}
        confirmText={t('confirm')}
        cancelText={t('cancel')}
      />
    </>
  )
}
