'use client'

import { SolifynCheckout } from "@solifyn/checkout/react"
import { useTranslations } from 'next-intl'

interface PaymentStepProps {
  sessionId: string
  activeTheme: 'light' | 'dark'
  isLive: boolean
  formData: any
  pricingType?: string
  onAddressValidationError?: (error: any) => void
}

export default function PaymentStep({
  sessionId,
  activeTheme,
  isLive,
  formData,
  pricingType,
  onAddressValidationError
}: PaymentStepProps) {
  const t = useTranslations('checkout')

  const isSubscription = pricingType === 'renewal' || pricingType === 'subscription' || pricingType === 'usage_based';

  // Sanitize prefill data to avoid validation errors from empty strings in Stripe/Whop
  const addressPrefill: Record<string, any> = {};
  if (formData.name?.trim()) addressPrefill.name = formData.name.trim();
  if (formData.country?.trim()) addressPrefill.country = formData.country.trim();
  if (formData.line1?.trim()) addressPrefill.line1 = formData.line1.trim();
  if (formData.city?.trim()) addressPrefill.city = formData.city.trim();
  if (formData.state?.trim()) addressPrefill.state = formData.state.trim();
  if (formData.postalCode?.trim()) addressPrefill.postalCode = formData.postalCode.trim();
  if (formData.phone?.trim()) addressPrefill.phone = formData.phone.trim();

  const prefillData: Record<string, any> = {};
  if (formData.email?.trim()) prefillData.email = formData.email.trim();
  if (Object.keys(addressPrefill).length > 0) {
    prefillData.address = addressPrefill;
  }

  const hasFullAddress = !!(
    formData.country?.trim() &&
    formData.line1?.trim() &&
    formData.postalCode?.trim() &&
    formData.state?.trim()
  );

  return (
    <SolifynCheckout
      key={`${activeTheme}_${sessionId}`} // Use dynamic key to force reload iframe when sessionId changes
      sessionId={sessionId}
      theme={activeTheme}
      environment={isLive ? 'production' : 'sandbox'}
      embedBaseUrl={process.env.NEXT_PUBLIC_SOLIFYN_EMBED_URL || 'https://app.solifyn.com'}
      hideEmail={!!formData.email?.trim()}
      hideAddressForm={hasFullAddress}
      setupFutureUsage={isSubscription ? 'off_session' : undefined}
      prefill={prefillData}
      onAddressValidationError={onAddressValidationError}
      labels={{
        initializing: t('button.initializing'),
        processing: t('button.processing'),
        payNow: t('button.payNow'),
        secured: t('button.secured'),
        pciDSS: t('button.pciDSS'),
        orderProcessedBy: t('button.orderProcessedBy', { domain: 'solifyn.com' }),
        privacy: t('button.privacy'),
        terms: t('button.terms')
      }}
      returnUrl={typeof window !== 'undefined' ? window.location.href : '/'}
      onComplete={(id: string) => {
        console.log("Payment completed", id);
        const params = new URLSearchParams(window.location.search);
        const redirectUrl = params.get('redirect_url');

        if (redirectUrl) {
          const target = redirectUrl.startsWith('http') ? redirectUrl : `https://${redirectUrl}`;
          window.location.href = target;
        } else {
          window.location.href = `/checkout/success?id=${id}${!isLive ? '&env=test' : ''}`;
        }
      }}
    />
  )
}

