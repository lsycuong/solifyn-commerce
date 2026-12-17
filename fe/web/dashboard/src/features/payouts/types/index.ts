export interface CurrencyInfo {
  flag: string;
  name: string;
  symbol: string;
}

export interface CurrencyBreakdownData {
  net: number;
  total_credits: number;
  total_debits: number;
  count: number;
}

export interface BalanceSummary {
  balance: number;
  currency: string;
  totalCredits: number;
  totalDebits: number;
  entryCount: number;
  currencyBreakdown: Record<string, CurrencyBreakdownData>;
}

export type BalanceEventType =
  | 'payment'
  | 'refund'
  | 'refund_reversal'
  | 'dispute'
  | 'dispute_reversal'
  | 'tax'
  | 'tax_reversal'
  | 'payment_fees'
  | 'refund_fees'
  | 'refund_fees_reversal'
  | 'dispute_fees'
  | 'payout'
  | 'payout_fees'
  | 'payout_reversal'
  | 'payout_fees_reversal'
  | 'withdrawal';

export interface BalanceEntry {
  id: string;
  source_whop_id: string;
  reference_object_id: string;
  event_type: BalanceEventType;
  amount: number;
  currency: string;
  is_credit: boolean;
  before_balance: number | null;
  after_balance: number | null;
  usd_equivalent_amount: number;
  description: string | null;
  created_at: string;
}

export interface BalanceListResponse {
  items: BalanceEntry[];
  total_count: number;
}

export interface PayoutTokenResponse {
  token: string;
}
