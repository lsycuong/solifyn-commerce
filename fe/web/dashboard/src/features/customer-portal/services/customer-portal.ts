import { apiFetch } from "@/lib/api-server";
import { ISharedPortalData } from "../types";

const LIVE_API = process.env.NEXT_PUBLIC_API_URL_LIVE || 'http://localhost:8000';
const TEST_API = process.env.NEXT_PUBLIC_API_URL_TEST || 'http://localhost:8001';

/**
 * Fetches customer portal data for a given token.
 * 
 * STRICT MODE ISOLATION:
 * - forceSandbox = true  → ONLY hits the TEST API. Never falls back to live.
 * - forceSandbox = false → ONLY hits the LIVE API. Never falls back to test.
 * 
 * Cross-contamination between live and sandbox data is a critical security issue
 * and must never be allowed. A token issued in sandbox MUST NOT work on the live portal.
 */
export async function getCustomerPortalData(
  token: string,
  businessId?: string,
  forceSandbox?: boolean,
): Promise<ISharedPortalData> {
  const baseUrl = forceSandbox ? TEST_API : LIVE_API;
  const query = businessId ? `?businessId=${businessId}` : "";

  console.log(`[CustomerPortalService] mode=${forceSandbox ? 'SANDBOX' : 'LIVE'} baseUrl=${baseUrl} token=${token.substring(0, 8)}...`);

  const data = await apiFetch(`/customers/customer-portal/${token}${query}`, {
    baseUrl,
    isPublic: true,
  }) as ISharedPortalData;

  if (forceSandbox && data) {
    (data as any).isFallbackTestMode = true;
  }

  return data;
}
