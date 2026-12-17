import { Suspense } from 'react';
import EmbedCheckoutClient from './EmbedCheckoutClient';

/**
 * Public hosted checkout embed page.
 * Route: /embed/checkout?sessionId=...&theme=...&...
 *
 * This page is loaded inside an <iframe> by the @solifyn/checkout SDK.
 * It renders WhopCheckoutEmbed and communicates back to the parent via postMessage.
 * End-users of the SDK never see this page directly — they only see the SDK component.
 */
export default function EmbedCheckoutPage() {
  return (
    // Suspense is required because EmbedCheckoutClient uses useSearchParams()
    <Suspense fallback={<div style={{ minHeight: '400px' }} />}>
      <EmbedCheckoutClient />
    </Suspense>
  );
}
