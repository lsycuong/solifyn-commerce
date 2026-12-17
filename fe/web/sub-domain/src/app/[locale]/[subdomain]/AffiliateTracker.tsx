'use client';

import { useEffect } from 'react';
import { useSearchParams } from 'next/navigation';

interface AffiliateTrackerProps {
  subdomain: string;
}

export default function AffiliateTracker({ subdomain }: AffiliateTrackerProps) {
  const searchParams = useSearchParams();

  useEffect(() => {
    const aff = searchParams.get('aff');
    if (aff) {
      localStorage.setItem('solifyn_aff', aff);
      console.log(`[AffiliateTracker] Persisted promoter code: ${aff}`);

      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      fetch(`${apiUrl}/public/referral/affiliate/click`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ partnerCode: aff, subdomain }),
      })
        .then((res) => res.json())
        .then((data) => console.log('[AffiliateTracker] Tracked click:', data))
        .catch((err) => console.error('[AffiliateTracker] Click tracking failed:', err));
    }
  }, [searchParams, subdomain]);

  return null;
}
