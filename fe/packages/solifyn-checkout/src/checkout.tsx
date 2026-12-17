import {
  forwardRef,
  useState,
  useImperativeHandle,
  useCallback,
  useEffect,
  useRef,
} from 'react';

// ─────────────────────────────────────────────────────────────────────────────
// Default hosted embed URL.
// In production this points to Solifyn's servers.
// Override via the `embedBaseUrl` prop for local development:
//   <SolifynCheckout embedBaseUrl="http://localhost:3000" ... />
// ─────────────────────────────────────────────────────────────────────────────
const DEFAULT_EMBED_BASE_URL = 'https://app.solifyn.com';

// ─────────────────────────────────────────────────────────────────────────────
// Self-contained CSS — injected once per page, never conflicts with host CSS.
// All class names are prefixed with `solifyn__`.
// ─────────────────────────────────────────────────────────────────────────────
const INJECTED_STYLES = `
  @keyframes solifynFadeInRight {
    from { opacity: 0; transform: translateX(20px); }
    to   { opacity: 1; transform: translateX(0);    }
  }
  @keyframes solifynFadeIn {
    from { opacity: 0; }
    to   { opacity: 1; }
  }
  @keyframes solifynSpin {
    to { transform: rotate(360deg); }
  }
  @keyframes solifynPulse {
    0%, 100% { opacity: 1; }
    50%       { opacity: 0.4; }
  }

  .solifyn__root {
    width: 100%;
    height: auto;
    position: relative;
    animation: solifynFadeInRight 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    box-sizing: border-box;
  }

  .solifyn__iframe-wrapper {
    width: 100%;
    position: relative;
    overflow: hidden;
  }

  .solifyn__iframe {
    width: 100%;
    border: none;
    display: block;
    transition: opacity 0.3s ease;
  }

  .solifyn__skeleton {
    width: 100%;
    min-height: 440px;
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    padding: 0.5rem;
    box-sizing: border-box;
  }

  .solifyn__skeleton-row {
    border-radius: 0.5rem;
    animation: solifynPulse 1.5s ease-in-out infinite;
  }
`;

let solifynStylesInjected = false;
function ensureStyles() {
  if (typeof document === 'undefined' || solifynStylesInjected) return;
  solifynStylesInjected = true;
  const el = document.createElement('style');
  el.setAttribute('data-solifyn', '1');
  el.textContent = INJECTED_STYLES;
  document.head.appendChild(el);
}

// ─────────────────────────────────────────────────────────────────────────────
// Build the iframe src URL from props
// ─────────────────────────────────────────────────────────────────────────────
function buildEmbedUrl(baseUrl: string, props: SolifynCheckoutProps): string {
  const {
    sessionId, membershipId, licenseId,
    theme, environment,
    hideEmail, hideAddressForm,
    hideTermsAndConditions,
    returnUrl, prefill,
    embedBaseUrl: _embedBaseUrl,
    // callbacks — never in URL
    onStateChange: _s, onComplete: _c,
    onAddressValidationError: _av, onCurrenciesAvailable: _ca, onCurrencyChanged: _cc,
    onSuccess: _os,
    ...extras
  } = props;

  const url = new URL(`${baseUrl}/embed/checkout`);

  if (sessionId) url.searchParams.set('sessionId', sessionId);
  if (membershipId) url.searchParams.set('membershipId', membershipId);
  if (licenseId) url.searchParams.set('licenseId', licenseId);
  if (theme) url.searchParams.set('theme', theme);
  if (environment) url.searchParams.set('environment', environment);
  if (hideEmail) url.searchParams.set('hideEmail', 'true');
  if (hideAddressForm) url.searchParams.set('hideAddressForm', 'true');
  if (hideTermsAndConditions) url.searchParams.set('hideTermsAndConditions', 'true');
  if (returnUrl) url.searchParams.set('returnUrl', returnUrl);
  if (props.hideSubmitButton) url.searchParams.set('hideSubmitButton', 'true');
  if (props.labels) {
    try { url.searchParams.set('labels', encodeURIComponent(JSON.stringify(props.labels))); } catch { }
  }

  if (prefill) {
    try { url.searchParams.set('prefill', encodeURIComponent(JSON.stringify(prefill))); } catch { }
  }

  // Remaining WhopCheckoutEmbed-specific props (e.g. setupFutureUsage, disableEmail)
  const safeExtras: Record<string, any> = {};
  for (const [k, v] of Object.entries(extras)) {
    if (v !== undefined && v !== null) safeExtras[k] = v;
  }
  if (Object.keys(safeExtras).length > 0) {
    try { url.searchParams.set('extras', encodeURIComponent(JSON.stringify(safeExtras))); } catch { }
  }

  return url.toString();
}

// ─────────────────────────────────────────────────────────────────────────────
// Public interfaces
// ─────────────────────────────────────────────────────────────────────────────
export interface SolifynCheckoutLabels {
  initializing?: string;
  processing?: string;
  payNow?: string;
  secured?: string;
  pciDSS?: string;
  orderProcessedBy?: string;
  privacy?: string;
  terms?: string;
}

export interface SolifynCheckoutProps {
  sessionId?: string;
  membershipId?: string;
  licenseId?: string;
  theme?: 'light' | 'dark' | 'system';
  environment?: 'production' | 'sandbox';
  prefill?: any;
  labels?: SolifynCheckoutLabels;
  hideEmail?: boolean;
  disableEmail?: boolean;
  hideAddressForm?: boolean;
  hideTermsAndConditions?: boolean;
  hideSubmitButton?: boolean;
  /**
   * Base URL of the Solifyn hosted embed page.
   * Defaults to `https://app.solifyn.com`.
   * Override for local development:
   *   embedBaseUrl={process.env.NEXT_PUBLIC_SOLIFYN_EMBED_URL || 'https://app.solifyn.com'}
   */
  embedBaseUrl?: string;
  onStateChange?: (state: any) => void;
  onComplete?: (id: string, extra?: any) => void;
  onAddressValidationError?: (error: any) => void;
  onCurrenciesAvailable?: (snapshot: any) => void;
  onCurrencyChanged?: (event: any) => void;
  returnUrl?: string;
  [key: string]: any;
}


// ─────────────────────────────────────────────────────────────────────────────
// SolifynCheckout — iframe-based checkout, zero Whop traces in this file.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Drop-in embedded checkout component powered by Solifyn.
 *
 * Works with any CSS framework (or none). No Tailwind required.
 * Dark mode is driven by the `theme` prop, not CSS classes.
 *
 * @example
 * <SolifynCheckout
 *   sessionId="sess_xxx"
 *   theme="dark"
 *   environment="production"
 *   onComplete={(id) => console.log('paid', id)}
 * />
 */
export const SolifynCheckout = forwardRef<any, SolifynCheckoutProps>((
  {
    environment = 'production',
    onStateChange,
    onComplete,
    onAddressValidationError,
    onCurrenciesAvailable,
    onCurrencyChanged,
    theme = 'light',
    hideEmail = false,
    hideAddressForm = false,
    hideTermsAndConditions = false,
    hideSubmitButton = false,
    labels,
    embedBaseUrl = DEFAULT_EMBED_BASE_URL,
    ...props
  },
  ref,
) => {
  useEffect(() => { ensureStyles(); }, []);

  const isDark = theme === 'dark';

  // ── Theme color tokens ──────────────────────────────────────
  const colors = {
    skeletonBg: isDark ? '#27272a' : '#f4f4f5',
  } as const;

  const [isEmbedReady, setIsEmbedReady] = useState(false);
  const [iframeHeight, setIframeHeight] = useState(480);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // ── Build iframe URL ────────────────────────────────────────
  const resolvedEmbedBaseUrl = (() => {
    // If a custom non-default URL is passed (like a specific staging URL), use it.
    // If the default production URL is passed, but we are running on localhost, fallback to localhost:3000.
    if (embedBaseUrl && embedBaseUrl !== DEFAULT_EMBED_BASE_URL) return embedBaseUrl;
    if (typeof window !== 'undefined') {
      const hostname = window.location.hostname;
      if (hostname === 'localhost' || hostname === '127.0.0.1' || hostname.startsWith('192.168.')) {
        return 'http://localhost:3000';
      }
    }
    return embedBaseUrl || DEFAULT_EMBED_BASE_URL;
  })();

  const embedUrl = buildEmbedUrl(resolvedEmbedBaseUrl, {
    environment,
    theme,
    hideEmail,
    hideAddressForm,
    hideTermsAndConditions,
    ...props,
  });

  // ── postMessage to iframe ───────────────────────────────────
  const postToIframe = useCallback((data: object) => {
    iframeRef.current?.contentWindow?.postMessage(data, '*');
  }, []);

  // ── Listen for messages FROM the iframe ────────────────────
  useEffect(() => {
    const handler = (e: MessageEvent) => {
      // Ignore messages not from our specific iframe
      if (iframeRef.current && e.source !== iframeRef.current.contentWindow) return;

      const { type, ...data } = (e.data as any) || {};
      if (typeof type !== 'string' || !type.startsWith('solifyn:')) return;

      switch (type) {
        case 'solifyn:ready':
          setIsEmbedReady(true);
          break;

        case 'solifyn:height':
          if (data.height && data.height > 0) setIframeHeight(data.height);
          break;

        case 'solifyn:state':
          if (onStateChange) onStateChange(data.state);
          break;

        case 'solifyn:complete':
          if (onComplete) onComplete(data.id, data.extra);
          break;

        case 'solifyn:error':
          if (onAddressValidationError) onAddressValidationError(data.error);
          break;

        case 'solifyn:currenciesAvailable':
          if (onCurrenciesAvailable) onCurrenciesAvailable(data.snapshot);
          break;

        case 'solifyn:currencyChanged':
          if (onCurrencyChanged) onCurrencyChanged(data.event);
          break;
      }
    };
    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, [onStateChange, onComplete, onAddressValidationError, onCurrenciesAvailable, onCurrencyChanged]);

  // ── Expose public API via ref ───────────────────────────────
  useImperativeHandle(ref, () => ({
    submit: () => postToIframe({ type: 'solifyn:submit' }),
    setEmail: (email: string) => postToIframe({ type: 'solifyn:setEmail', email }),
    getEmail: () => postToIframe({ type: 'solifyn:getEmail' }),
    setAddress: (address: any) => postToIframe({ type: 'solifyn:setAddress', address }),
    getAddress: () => postToIframe({ type: 'solifyn:getAddress' }),
    getAvailableCurrencies: () => postToIframe({ type: 'solifyn:getAvailableCurrencies' }),
    setDisplayCurrency: (currency: string) => postToIframe({ type: 'solifyn:setDisplayCurrency', currency }),
  }));

  return (
    <div className="solifyn__root">

      {/* ── Iframe wrapper ─────────────────────────────────── */}
      <div className="solifyn__iframe-wrapper">
        {/* Skeleton shown while iframe is initializing */}
        {!isEmbedReady && (
          <div className="solifyn__skeleton">
            {[80, 80, 60, 80, 60, 80].map((h, i) => (
              <div
                key={i}
                className="solifyn__skeleton-row"
                style={{ height: h, backgroundColor: colors.skeletonBg, animationDelay: `${i * 0.1}s` }}
              />
            ))}
          </div>
        )}

        <iframe
          ref={iframeRef}
          src={embedUrl}
          className="solifyn__iframe"
          style={{
            height: iframeHeight,
            opacity: isEmbedReady ? 1 : 0,
            position: isEmbedReady ? 'static' : 'absolute',
            pointerEvents: isEmbedReady ? 'auto' : 'none',
          }}
          // Security: allow payment-related browser APIs inside the iframe
          allow="payment; clipboard-write"
          scrolling="no"
          title="Solifyn Checkout"
        />
      </div>

    </div>
  );
});

SolifynCheckout.displayName = 'SolifynCheckout';

// ── Backward-compatible aliases ────────────────────────────────────────────
export const SolifynCheckoutEmbed = SolifynCheckout;
export type SolifynCheckoutEmbedProps = SolifynCheckoutProps;
export type SolifynCheckoutEmbedLabels = SolifynCheckoutLabels;

// Hook alias (noop — controls are now postMessage-based)
export const useSolifynCheckoutControls = () => ({ current: null });
export const useSolifynCheckoutEmbedControls = useSolifynCheckoutControls;
