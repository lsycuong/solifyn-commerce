'use client'

import { useState, useEffect } from 'react'
import { createCheckoutSession, createCollectionCheckoutSession } from '@/app/actions/checkout'
import { useTheme } from 'next-themes'
import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import AddressForm from './address-form.client'
import PaymentStep from './payment-step.client'
import { State } from 'country-state-city'
import CustomFieldsModal from './custom-fields-modal.client'
import { useTranslations } from 'next-intl'
import { getCountryForTimezone } from 'countries-and-timezones'

interface FormData {
  name: string;
  email: string;
  phone: string;
  country: string;
  line1: string;
  city: string;
  state: string;
  postalCode: string;
}

interface CheckoutButtonProps {
  merchantBizId: string;
  price: number;
  currency: string;
  productName: string;
  productId?: string;
  collectionId?: string;
  isLive: boolean;
  quantity: number;
  discountCode?: string;
  storeName: string;
  merchantAvatar?: string;
  customFields?: any[];
  pricingType?: string;
  prefill?: {
    email?: string;
    isEmailLocked?: boolean;
    address?: {
      name?: string;
      country?: string;
      line1?: string;
      city?: string;
      state?: string;
      postalCode?: string;
    }
  }
}

const guessCountryByTimezone = (): string => {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (!tz) return 'US';

    const countryInfo = getCountryForTimezone(tz);
    if (countryInfo && countryInfo.id) {
      return countryInfo.id;
    }

    if (tz.includes('Ho_Chi_Minh') || tz.includes('Saigon') || tz.includes('Hanoi')) return 'VN';
    if (tz.includes('Bangkok')) return 'TH';
    if (tz.includes('Singapore')) return 'SG';
    if (tz.includes('Tokyo')) return 'JP';
    if (tz.includes('Seoul')) return 'KR';
    if (tz.includes('Jakarta')) return 'ID';
    if (tz.includes('Manila')) return 'PH';
    if (tz.includes('Kuala_Lumpur')) return 'MY';
    if (tz.includes('London')) return 'GB';
    if (tz.includes('Paris')) return 'FR';
    if (tz.includes('Berlin')) return 'DE';
    if (tz.includes('Rome')) return 'IT';
    if (tz.includes('Madrid')) return 'ES';
    if (tz.includes('Sydney') || tz.includes('Melbourne')) return 'AU';
    if (tz.includes('Toronto') || tz.includes('Vancouver')) return 'CA';
  } catch (e) {
    // ignore
  }
  return 'US';
};

export default function CheckoutButton({
  price,
  currency,
  productId,
  collectionId,
  isLive,
  quantity,
  discountCode,
  customFields,
  pricingType,
  prefill
}: CheckoutButtonProps) {
  const t = useTranslations('checkout')
  const [step, setStep] = useState<'info' | 'questions' | 'payment'>('info')
  const [formData, setFormData] = useState<FormData>(() => {
    const countryCode = prefill?.address?.country || guessCountryByTimezone()
    let stateCode = prefill?.address?.state || ''

    // Resolve state name to code if possible
    if (stateCode && countryCode) {
      const countryStates = State.getStatesOfCountry(countryCode)
      const match = countryStates.find(s =>
        s.isoCode.toLowerCase() === stateCode.toLowerCase() ||
        s.name.toLowerCase() === stateCode.toLowerCase()
      )
      if (match) stateCode = match.isoCode
    }

    return {
      name: prefill?.address?.name || '',
      email: prefill?.email || '',
      phone: '',
      country: countryCode,
      line1: prefill?.address?.line1 || '',
      city: prefill?.address?.city || '',
      state: stateCode,
      postalCode: prefill?.address?.postalCode || '',
    }
  })

  const [sessionLoading, setSessionLoading] = useState(false)
  const [error, setError] = useState('')
  const [sessionId, setSessionId] = useState<string | null>(null)
  const { resolvedTheme } = useTheme()
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [mounted, setMounted] = useState(false)
  const [autofillError, setAutofillError] = useState(false)
  const [customFieldResponses, setCustomFieldResponses] = useState<Record<string, any> | null>(null)
  const [showQuestions, setShowQuestions] = useState(false)
  const [isEmailLocked, setIsEmailLocked] = useState(prefill?.isEmailLocked || false)

  useEffect(() => {
    setMounted(true)
    const checkoutId = searchParams.get('checkout_id')

    // Only show modal automatically if there's no existing session in URL
    // If there is a session, fetchSession will handle restoring the state
    if (customFields && (customFields || []).filter((f: any) => f.name?.trim()).length > 0 && !customFieldResponses && !checkoutId) {
      setShowQuestions(true)
    }

    if (!checkoutId) {
      // No session in URL — reset to info step (handles "Change Details" back navigation)
      setStep('info')
      setSessionId(null)
      setIsEmailLocked(prefill?.isEmailLocked || false)
      return
    }

    // Existing session in URL — restore it
    const fetchSession = async () => {
      setSessionLoading(true)
      try {
        const apiUrl = isLive
          ? (process.env.NEXT_PUBLIC_API_URL_LIVE || 'http://localhost:8000')
          : (process.env.NEXT_PUBLIC_API_URL_TEST || 'http://localhost:8000')

        const response = await fetch(`${apiUrl}/checkout/session/${checkoutId}`)
        if (response.ok) {
          const data = await response.json()
          const sId = data.session_id || data.whopSessionId
          if (sId) {
            setSessionId(sId)

            // Restore address info with prefilled email fallback
            if (data.billingAddress) {
              setFormData(prev => ({
                ...prev,
                ...data.billingAddress,
                email: data.customerEmail || data.billingAddress.email || prev.email
              }))
            } else if (data.customerEmail) {
              setFormData(prev => ({ ...prev, email: data.customerEmail }))
            }

            // Restore custom field responses
            if (data.customFields) {
              setCustomFieldResponses(data.customFields)
            }

            setIsEmailLocked(prefill?.isEmailLocked || !!data.customFields?.isEmailLocked)
          }
        }
      } catch (e) {
        console.error("Failed to fetch checkout session:", e)
      } finally {
        setSessionLoading(false)
      }
    }
    fetchSession()
  }, [searchParams])

  const selectStyles = {
    control: (base: any, state: any) => ({
      ...base,
      backgroundColor: 'transparent',
      border: 'none',
      boxShadow: 'none',
      height: '42px',
      fontSize: '0.85rem',
      cursor: 'pointer',
      paddingLeft: '8px',
      color: (mounted && resolvedTheme === 'dark') ? '#ffffff' : '#000000',
    }),
    menu: (base: any, state: any) => ({
      ...base,
      backgroundColor: (mounted && resolvedTheme === 'dark') ? '#141414ff' : '#ffffff',
      border: `1px solid ${(mounted && resolvedTheme === 'dark') ? '#27272a' : '#e4e4e7'}`,
      borderRadius: '10px',
      boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
      zIndex: 9999,
      display: state.options.length === 0 ? 'none' : 'block',
    }),
    menuPortal: (base: any) => ({
      ...base,
      zIndex: 9999,
    }),
    option: (base: any, state: any) => ({
      ...base,
      backgroundColor: state.isFocused
        ? ((mounted && resolvedTheme === 'dark') ? '#27272a' : '#f4f4f5')
        : 'transparent',
      color: (mounted && resolvedTheme === 'dark') ? '#ffffff' : '#000000',
      fontSize: '0.875rem',
      cursor: 'pointer',
    }),
    singleValue: (base: any) => ({
      ...base,
      color: (mounted && resolvedTheme === 'dark') ? '#ffffff' : '#000000',
    }),
    input: (base: any) => ({
      ...base,
      color: (mounted && resolvedTheme === 'dark') ? '#ffffff' : '#000000',
    }),
    placeholder: (base: any) => ({
      ...base,
      color: (mounted && resolvedTheme === 'dark') ? '#71717a' : '#9ca3af',
    }),
    indicatorSeparator: () => ({
      display: 'none',
    }),
  };

  const inputClasses = "w-full px-4 h-[42px] border border-zinc-300 dark:border-zinc-700 rounded-[0.5rem] text-[0.85rem] focus:ring-1 focus:ring-zinc-900 dark:focus:ring-zinc-100 focus:border-transparent outline-none transition-all placeholder:text-zinc-500 dark:placeholder:text-zinc-600 dark:text-zinc-200";
  const labelClasses = "block  tracking-wider text-zinc-600 dark:text-zinc-300 mb-1.5 ml-1";

  const handleContinueToPayment = async (e: React.FormEvent) => {
    e.preventDefault()
    setSessionLoading(true)
    setError('')

    try {
      if (!formData.name || !formData.email || !formData.country || !formData.line1 || !formData.postalCode) {
        setError(t('address.requiredFields'))
        setSessionLoading(false)
        return
      }

      const currentParams = new URLSearchParams(window.location.search);
      const aff = currentParams.get('aff') || undefined
      const customPriceParam = currentParams.get('price')
      const customPrice = customPriceParam ? parseFloat(customPriceParam) : undefined

      const addonsParam = currentParams.get('addons') || ''
      const selectedAddons: { productId: string; quantity: number }[] = []
      if (addonsParam) {
        addonsParam.split(',').forEach(pair => {
          const [addonId, qtyStr] = pair.split(':')
          if (addonId && qtyStr) {
            selectedAddons.push({
              productId: addonId,
              quantity: Math.max(0, parseInt(qtyStr) || 0)
            })
          }
        })
      }

      const mergedCustomFields = {
        ...customFieldResponses,
        selectedAddons
      }

      const existingCheckoutId = currentParams.get('checkout_id') || undefined

      const res = (collectionId && !productId)
        ? await createCollectionCheckoutSession(collectionId, isLive, quantity, discountCode, mergedCustomFields, aff)
        : await createCheckoutSession(productId!, currency, isLive, quantity, discountCode, customPrice, formData.email, formData, mergedCustomFields, aff, existingCheckoutId)

      if (res.error) {
        setError(res.error)
        setSessionLoading(false)
      } else if (res.id) {
        // If price is 0, redirect to success page directly
        if (price === 0) {
          router.push(`/checkout/success?id=${res.id}`)
          return
        }

        setSessionId(res.session_id || res.whopSessionId || res.id || null)
        setStep('payment')
        const params = new URLSearchParams(window.location.search)
        params.set('checkout_id', res.id)
        params.set('step', 'payment')
        router.push(`${pathname}?${params.toString()}`, { scroll: false })
        setSessionLoading(false)
      }
    } catch (e: any) {
      setError(t('address.unexpectedError'))
      setSessionLoading(false)
    }
  }

  if (sessionLoading) {
    return (
      <div className="w-full space-y-8 animate-pulse px-2 -mt-4">
        {/* Contact Info Skeleton */}
        <div className="space-y-4">
          <div className="h-4 w-32 bg-zinc-100 dark:bg-zinc-800 rounded" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="h-10 bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-100 dark:border-zinc-800/50 rounded-lg" />
            <div className="h-10 bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-100 dark:border-zinc-800/50 rounded-lg" />
          </div>
        </div>

        {/* Payment Methods Skeleton */}
        <div className="space-y-3 pt-4">
          <div className="h-4 w-32 bg-zinc-100 dark:bg-zinc-800 rounded" />
          <div className="grid grid-cols-2 gap-4">
            <div className="h-14 bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-100 dark:border-zinc-800/50 rounded-xl" />
            <div className="h-14 bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-100 dark:border-zinc-800/50 rounded-xl" />
          </div>
        </div>

        {/* Card Details Skeleton */}
        <div className="space-y-4">
          <div className="h-12 bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-100 dark:border-zinc-800/50 rounded-xl" />
          <div className="grid grid-cols-2 gap-4">
            <div className="h-12 bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-100 dark:border-zinc-800/50 rounded-xl" />
            <div className="h-12 bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-100 dark:border-zinc-800/50 rounded-xl" />
          </div>
        </div>

        {/* Card Details Skeleton */}
        <div className="space-y-4">
          <div className="h-12 bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-100 dark:border-zinc-800/50 rounded-xl" />
          <div className="grid grid-cols-2 gap-4">
            <div className="h-12 bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-100 dark:border-zinc-800/50 rounded-xl" />
            <div className="h-12 bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-100 dark:border-zinc-800/50 rounded-xl" />
          </div>
        </div>

      </div>
    )
  }

  if (step === 'info') {
    return (
      <>
        <AddressForm
          formData={formData}
          setFormData={setFormData}
          autofillError={autofillError}
          setAutofillError={setAutofillError}
          error={error}
          sessionLoading={sessionLoading}
          price={price}
          handleContinueToPayment={handleContinueToPayment}
          resolvedTheme={resolvedTheme}
          mounted={mounted}
          selectStyles={selectStyles}
          inputClasses={inputClasses}
          labelClasses={labelClasses}
          isEmailLocked={isEmailLocked}
        />
        {showQuestions && customFields && (
          <CustomFieldsModal
            fields={customFields}
            onComplete={(responses) => {
              setCustomFieldResponses(responses);
              setShowQuestions(false);
            }}
          />
        )}
      </>
    )
  }

  if (step === 'payment' && sessionId) {
    const activeTheme = mounted && resolvedTheme === 'dark' ? 'dark' : 'light';
    return (
      <PaymentStep
        sessionId={sessionId}
        activeTheme={activeTheme}
        isLive={isLive}
        formData={formData}
        pricingType={pricingType}
        onAddressValidationError={(error) => {
          console.error("Address validation error:", error)
          setStep('info')
          setError(error?.message || t('button.addressValidationError'))

          // Revert URL
          const params = new URLSearchParams(window.location.search)
          params.delete('step')
          router.push(`${pathname}?${params.toString()}`, { scroll: false })
        }}
      />
    )
  }

  return null
}
