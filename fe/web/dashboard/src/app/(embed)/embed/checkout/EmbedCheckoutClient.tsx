'use client';

import { useEffect, useRef, useCallback, useState } from 'react';
import { WhopCheckoutEmbed, useCheckoutEmbedControls } from '@whop/checkout/react';
import { useSearchParams } from 'next/navigation';
import { motion, useMotionValue, useAnimationFrame, useTransform } from 'framer-motion';

const WhopCheckoutEmbedAny = WhopCheckoutEmbed as any;

// ─────────────────────────────────────────────────────────────────────────────
// ShinyText — animated gradient "Processing..." label
// ─────────────────────────────────────────────────────────────────────────────
interface ShinyTextProps {
  text: string;
  speed?: number;
  color?: string;
  shineColor?: string;
  spread?: number;
}

function ShinyText({ text, speed = 1.2, color = '#a1a1aa', shineColor = '#ffffff', spread = 120 }: ShinyTextProps) {
  const progress = useMotionValue(0);
  const elapsed = useRef(0);
  const lastTime = useRef<number | null>(null);

  useAnimationFrame(time => {
    if (lastTime.current === null) { lastTime.current = time; return; }
    elapsed.current += time - lastTime.current;
    lastTime.current = time;
    const p = ((elapsed.current % (speed * 1000)) / (speed * 1000)) * 100;
    progress.set(p);
  });

  const backgroundPosition = useTransform(progress, p => `${150 - p * 2}% center`);

  return (
    <motion.span
      style={{
        display: 'inline-block',
        fontWeight: 600,
        letterSpacing: '-0.01em',
        backgroundImage: `linear-gradient(${spread}deg, ${color} 0%, ${color} 35%, ${shineColor} 50%, ${color} 65%, ${color} 100%)`,
        backgroundSize: '200% auto',
        WebkitBackgroundClip: 'text',
        backgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundPosition,
      }}
    >
      {text}
    </motion.span>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// EmbedCheckoutClient
//
// Renders inside the <iframe> loaded by @solifyn/checkout SDK.
// Owns ALL UI: form (via WhopCheckoutEmbed) + skeleton + Pay Now button + branding.
// Communicates with the parent SDK instance via postMessage.
//
// Changing this file = instant deploy, no npm i needed by SDK consumers.
// ─────────────────────────────────────────────────────────────────────────────
export default function EmbedCheckoutClient() {
  const searchParams = useSearchParams();

  // ── URL params ───────────────────────────────────────────────
  const sessionId = searchParams.get('sessionId') || '';
  const theme = (searchParams.get('theme') || 'light') as 'light' | 'dark';
  const environment = (searchParams.get('environment') || 'production') as 'production' | 'sandbox';
  const hideEmail = searchParams.get('hideEmail') === 'true';
  const hideAddressForm = searchParams.get('hideAddressForm') === 'true';
  const hideSubmitButton = searchParams.get('hideSubmitButton') === 'true';
  const returnUrl = searchParams.get('returnUrl') || (typeof window !== 'undefined' ? window.location.origin : '/');

  let prefill: any = undefined;
  try { if (searchParams.get('prefill')) prefill = JSON.parse(decodeURIComponent(searchParams.get('prefill')!)); } catch { }

  let extras: Record<string, any> = {};
  try { if (searchParams.get('extras')) extras = JSON.parse(decodeURIComponent(searchParams.get('extras')!)); } catch { }

  // Labels — fully customizable by SDK consumer, falls back to English defaults
  const currentLocale = extras.locale || searchParams.get('locale') || 'en';

  const arabicLabels = {
    initializing: 'جاري تهيئة الدفع...',
    processing: 'جاري المعالجة...',
    payNow: 'الدفع الآن',
    orderProcessedBy: 'تمت معالجة الطلب بواسطة Whop، شريكنا المسجل للتجارة. بدعم من solifyn.com',
    privacy: 'سياسة الخصوصية',
    terms: 'شروط الخدمة',
  };

  const getTranslatedLabels = (loc: string) => {
    if (loc === 'ar') return arabicLabels;
    return {
      initializing: 'Initializing checkout...',
      processing: 'Processing...',
      payNow: 'Pay now',
      orderProcessedBy: 'Order processed by Whop, our partner Merchant of Record. Powered by solifyn.com',
      privacy: 'Privacy Policy',
      terms: 'Terms of Service',
    };
  };

  const defaultLabels = getTranslatedLabels(currentLocale);
  try {
    const raw = searchParams.get('labels');
    if (raw) Object.assign(defaultLabels, JSON.parse(decodeURIComponent(raw)));
  } catch { }
  const lbl = defaultLabels;

  // ── State ────────────────────────────────────────────────────
  const [isEmbedLoaded, setIsEmbedLoaded] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDisabled, setIsDisabled] = useState(false);

  // ── Refs ─────────────────────────────────────────────────────
  const embedRef = useCheckoutEmbedControls();
  const rootRef = useRef<HTMLDivElement>(null);
  const submitTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Theme colors ─────────────────────────────────────────────
  const isDark = theme === 'dark';
  const colors = {
    bg: isDark ? '#1A1A1A' : '#ffffff',
    text: isDark ? '#f4f4f5' : '#18181b',
    textMuted: isDark ? '#a1a1aa' : '#71717a',
    dot: isDark ? '#3f3f46' : '#d4d4d8',
    btnBg: isDark ? '#e4e4e7' : '#1A1A1A',
    btnText: isDark ? '#18181b' : '#f4f4f5',
    shineBase: isDark ? '#71717a' : '#b5b5b5',
    shineLight: isDark ? '#e4e4e7' : '#ffffff',
    skeleton: isDark ? '#27272a' : '#f4f4f5',
    skeletonShimmer: isDark ? '#3f3f46' : '#e4e4e7',
    divider: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)',
  };

  // ── postMessage helper ────────────────────────────────────────
  const postToParent = useCallback((data: object) => {
    if (typeof window !== 'undefined' && window.parent !== window) {
      window.parent.postMessage(data, '*');
    }
  }, []);

  // ── Auto-resize: report height to parent SDK ──────────────────
  useEffect(() => {
    if (!rootRef.current) return;
    const observer = new ResizeObserver(() => {
      if (rootRef.current) postToParent({ type: 'solifyn:height', height: rootRef.current.scrollHeight });
    });
    observer.observe(rootRef.current);
    return () => observer.disconnect();
  }, [postToParent]);

  // ── Signal ready on mount ─────────────────────────────────────
  useEffect(() => {
    postToParent({ type: 'solifyn:ready' });
  }, [postToParent]);

  // ── Cleanup ───────────────────────────────────────────────────
  useEffect(() => {
    // Safety fallback: if WhopCheckoutEmbed takes too long to fire state change, show it anyway
    const fallbackTimer = setTimeout(() => {
      setIsEmbedLoaded(true);
    }, 4500);

    return () => {
      if (submitTimeoutRef.current) clearTimeout(submitTimeoutRef.current);
      clearTimeout(fallbackTimer);
    };
  }, []);

  // ── Listen for commands from the parent SDK (ref API) ─────────
  useEffect(() => {
    const handler = async (e: MessageEvent) => {
      const { type, ...data } = (e.data as any) || {};
      if (typeof type !== 'string' || !type.startsWith('solifyn:')) return;

      switch (type) {
        case 'solifyn:submit': {
          triggerSubmit();
          break;
        }
        case 'solifyn:setEmail': (embedRef.current as any)?.setEmail?.(data.email); break;
        case 'solifyn:getEmail': {
          const email = (embedRef.current as any)?.getEmail?.();
          postToParent({ type: 'solifyn:emailValue', email });
          break;
        }
        case 'solifyn:setAddress': (embedRef.current as any)?.setAddress?.(data.address); break;
        case 'solifyn:getAddress': {
          const address = (embedRef.current as any)?.getAddress?.();
          postToParent({ type: 'solifyn:addressValue', address });
          break;
        }
        case 'solifyn:setDisplayCurrency': (embedRef.current as any)?.setDisplayCurrency?.(data.currency); break;
      }
    };
    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, [embedRef, postToParent]);

  // ── Shared submit logic ───────────────────────────────────────
  const triggerSubmit = useCallback(async () => {
    setIsSubmitting(true);
    if (submitTimeoutRef.current) clearTimeout(submitTimeoutRef.current);
    // Safety fallback: reset after 3.5s if WhopCheckoutEmbed never responds
    submitTimeoutRef.current = setTimeout(() => {
      setIsSubmitting(false);
      submitTimeoutRef.current = null;
    }, 3500);
    try { await (embedRef.current as any)?.submit(); } catch { }
  }, [embedRef]);

  // ── WhopCheckoutEmbed event handlers ─────────────────────────
  const handleStateChange = useCallback((state: any) => {
    // Clear safety timeout — real state arrived
    if (submitTimeoutRef.current) { clearTimeout(submitTimeoutRef.current); submitTimeoutRef.current = null; }

    if (state === 'loading') { setIsSubmitting(true); setIsDisabled(false); }
    else if (state === 'disabled') { setIsSubmitting(false); setIsDisabled(true); }
    else { setIsSubmitting(false); setIsDisabled(false); }

    postToParent({ type: 'solifyn:state', state });
  }, [postToParent]);

  const handleComplete = useCallback((id: string, extra?: any) => {
    if (submitTimeoutRef.current) { clearTimeout(submitTimeoutRef.current); submitTimeoutRef.current = null; }
    setIsSubmitting(false);
    postToParent({ type: 'solifyn:complete', id, extra });
  }, [postToParent]);

  const handleAddressValidationError = useCallback((error: any) => {
    if (submitTimeoutRef.current) { clearTimeout(submitTimeoutRef.current); submitTimeoutRef.current = null; }
    setIsSubmitting(false);
    postToParent({ type: 'solifyn:error', error });
  }, [postToParent]);

  const handleCurrenciesAvailable = useCallback((snapshot: any) => {
    postToParent({ type: 'solifyn:currenciesAvailable', snapshot });
  }, [postToParent]);

  const handleCurrencyChanged = useCallback((event: any) => {
    postToParent({ type: 'solifyn:currencyChanged', event });
  }, [postToParent]);

  // ── Guard ─────────────────────────────────────────────────────
  if (!sessionId) {
    return (
      <div style={{ padding: '2rem', color: '#71717a', fontSize: '0.875rem', fontFamily: 'system-ui, sans-serif' }}>
        Missing <code>sessionId</code> parameter.
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────
  // Render
  // ─────────────────────────────────────────────────────────────
  return (
    <div
      ref={rootRef}
      dir={currentLocale === 'ar' ? 'rtl' : 'ltr'}
      style={{
        width: '100%',
        backgroundColor: colors.bg,
        boxSizing: 'border-box',
        fontFamily: 'inherit',
      }}
    >
      {/* ── Checkout form (WhopCheckoutEmbed) ────────────── */}
      <div style={{ position: 'relative' }}>

        {/* Skeleton shown while WhopCheckoutEmbed hydrates */}
        {!isEmbedLoaded && (
          <div style={{
            position: 'absolute', inset: 0,
            display: 'flex', flexDirection: 'column', gap: '0.75rem',
            padding: '0.5rem', boxSizing: 'border-box', minHeight: 440,
          }}>
            {[80, 80, 56, 80, 56, 80].map((h, i) => (
              <div
                key={i}
                style={{
                  height: h, borderRadius: '0.5rem',
                  backgroundColor: colors.skeleton,
                  animation: `solifynPulse 1.5s ease-in-out ${i * 0.1}s infinite`,
                }}
              />
            ))}
          </div>
        )}

        {/* Inject keyframes once */}
        <style>{`
          @keyframes solifynPulse {
            0%, 100% { opacity: 1; }
            50%       { opacity: 0.45; }
          }
          @keyframes solifynFadeIn {
            from { opacity: 0; }
            to   { opacity: 1; }
          }
        `}</style>

        <div style={{ opacity: isEmbedLoaded ? 1 : 0, transition: 'opacity 0.3s ease' }}>
          <WhopCheckoutEmbedAny
            ref={embedRef}
            {...extras}
            sessionId={sessionId}
            theme={theme}
            environment={environment}
            hideEmail={hideEmail}
            hideAddressForm={hideAddressForm}
            hideTermsAndConditions={true}
            hideSubmitButton={true}
            prefill={prefill}
            returnUrl={returnUrl}
            onStateChange={(s: any) => {
              if (!isEmbedLoaded) setIsEmbedLoaded(true);
              handleStateChange(s);
            }}
            onComplete={handleComplete}
            onAddressValidationError={handleAddressValidationError}
            onCurrenciesAvailable={handleCurrenciesAvailable}
            onCurrencyChanged={handleCurrencyChanged}
            styles={{
              container: { paddingLeft: 0, paddingRight: 0, paddingTop: 0, paddingBottom: 0 },
            }}
          />
        </div>
      </div>

      {/* ── Control/Footer container sitting below the embed area ── */}
      <div style={{
        position: 'relative',
        zIndex: 10,
        paddingLeft: '1rem',
        paddingRight: '1rem',
      }}>
        {/* ── Pay Now Button ────────────────────────────────── */}
        {!hideSubmitButton && (
          <div style={{
            paddingBottom: '0.25rem',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'stretch',
            position: 'relative',
          }}>

            <button
              type="button"
              disabled={!isEmbedLoaded || isSubmitting || isDisabled}
              onClick={triggerSubmit}
              style={{
                width: '100%',
                height: '2.5rem',
                borderRadius: '0.5rem',
                border: 'none',
                cursor: (!isEmbedLoaded || isSubmitting || isDisabled) ? 'not-allowed' : 'pointer',
                opacity: (!isEmbedLoaded || isSubmitting || isDisabled) ? 0.65 : 1,
                fontSize: '0.875rem',
                fontWeight: 600,
                fontFamily: 'inherit',
                letterSpacing: '-0.01em',
                backgroundColor: colors.btnBg,
                color: colors.btnText,
                transition: 'opacity 0.15s ease, background-color 0.15s ease',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              {isSubmitting ? (
                <ShinyText
                  text={lbl.processing}
                  speed={1.2}
                  color={colors.shineBase}
                  shineColor={colors.shineLight}
                />
              ) : (
                <span>{isEmbedLoaded ? lbl.payNow : lbl.initializing}</span>
              )}
            </button>
          </div>
        )}

        {/* ── Branding Footer ───────────────────────────────── */}
        <div style={{
          marginTop: '1.5rem',
          paddingBottom: '1rem',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          userSelect: 'text',
          animation: 'solifynFadeIn 0.8s ease-out forwards',
        }}>
          <p style={{
            fontSize: '0.8rem',
            color: colors.textMuted,
            lineHeight: 1.6,
            maxWidth: '28rem',
            margin: '0 0 0.4rem 0',
          }}>
            {lbl.orderProcessedBy}
          </p>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.6rem',
            fontSize: '0.8rem',
            color: colors.textMuted,
            letterSpacing: '-0.01em',
          }}>
            <a
              href="https://solifyn.com"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: colors.textMuted, textDecoration: 'none', transition: 'color 0.2s' }}
              onMouseOver={(e) => (e.currentTarget.style.color = colors.text)}
              onMouseOut={(e) => (e.currentTarget.style.color = colors.textMuted)}
            >
              Solifyn
            </a>
            <span style={{ width: 2, height: 2, borderRadius: 9999, backgroundColor: colors.dot, flexShrink: 0 }} />
            <a
              href="https://solifyn.com/privacy-policy"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: colors.textMuted, textDecoration: 'none', transition: 'color 0.2s' }}
              onMouseOver={(e) => (e.currentTarget.style.color = colors.text)}
              onMouseOut={(e) => (e.currentTarget.style.color = colors.textMuted)}
            >
              {lbl.privacy}
            </a>
            <span style={{ width: 2, height: 2, borderRadius: 9999, backgroundColor: colors.dot, flexShrink: 0 }} />
            <a
              href="https://solifyn.com/terms-of-service"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: colors.textMuted, textDecoration: 'none', transition: 'color 0.2s' }}
              onMouseOver={(e) => (e.currentTarget.style.color = colors.text)}
              onMouseOut={(e) => (e.currentTarget.style.color = colors.textMuted)}
            >
              {lbl.terms}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
