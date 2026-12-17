import { apiFetch } from "@/lib/api";
import { PayoutTokenResponse } from "../types";

/**
 * Fetches the Whop Payouts session token.
 */
export async function getPayoutToken(fetcher = apiFetch): Promise<PayoutTokenResponse> {
  return fetcher('/payouts/token');
}
