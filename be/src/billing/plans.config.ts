/**
 * Platform Plan Configuration — Single Source of Truth
 *
 * This file defines all platform subscription tiers.
 * It is referenced by:
 *   - The public GET /billing/plans API endpoint (served to frontend)
 *   - checkout.service.ts (isPlatformProduct check)
 *   - webhook-payment.service.ts (fee assignment on payment success)
 *
 * To change a plan: edit here only. The backend services read from this
 * config at startup, so no DB migrations are needed.
 */

export interface PlanConfig {
  id: string;
  name: string;
  badge: string;
  price: number;
  feePercent: number;  // e.g. 0.03 = 3%
  feeFlat: number;     // e.g. 0.15 = $0.15
  appFeeFlat: number;  // fee flat used for checkout calculations (0.15, 0.10, 0.05)
  whopProductId: string;
  features: string[];
}

const PRO_PRODUCT_ID =
  process.env.PLATFORM_PRO_PRODUCT_ID || 'prod_Z6WUp3C9rHoCS';
const BIZ_PRODUCT_ID =
  process.env.PLATFORM_BUSINESS_PRODUCT_ID || 'prod_2klrIimfR4RCQ';

export const PLATFORM_PLANS: PlanConfig[] = [
  {
    id: 'STARTER',
    name: 'Starter',
    badge: 'Free',
    price: 0,
    feePercent: 0.026,
    feeFlat: 0.35,
    appFeeFlat: 0.15,
    whopProductId: '',
    features: [
      'No monthly subscription cost',
      '2.6% + $0.35 per checkout',
      'All features to sell',
      'Standard ticket support',
    ],
  },
  {
    id: 'PRO',
    name: 'Pro',
    badge: 'Most Popular',
    price: 20,
    feePercent: 0.022,
    feeFlat: 0.30,
    appFeeFlat: 0.10,
    whopProductId: PRO_PRODUCT_ID,
    features: [
      '$20.00 / month flat subscription',
      '2.2% + $0.30 per checkout',
      'All features on Starter',
      'Priority ticket support',
    ],
  },
  {
    id: 'BUSINESS',
    name: 'Business',
    badge: 'Enterprise',
    price: 100,
    feePercent: 0.022,
    feeFlat: 0.35,
    appFeeFlat: 0.05,
    whopProductId: BIZ_PRODUCT_ID,
    features: [
      '$100.00 / month flat subscription',
      '2.2% + $0.35 per checkout',
      'All features on Pro',
      'Priority ticket support',
    ],
  },
];

/** Map for O(1) lookup by plan ID */
export const PLATFORM_PLANS_MAP = new Map<string, PlanConfig>(
  PLATFORM_PLANS.map((p) => [p.id, p]),
);

/** All platform Whop product IDs (for isPlatformProduct checks) */
export const PLATFORM_PRODUCT_IDS = new Set<string>(
  PLATFORM_PLANS.map((p) => p.whopProductId).filter(Boolean),
);
