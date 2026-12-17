'use server'

import { cookies } from 'next/headers';

export interface CheckoutResponse {
  id?: string;
  session_id?: string;
  checkout_url?: string;
  whopSessionId?: string;
  error?: string;
  [key: string]: any;
}

/**
 * Validates the checkout session parameters
 */
function validateCheckoutInput(productId: string, quantity: number) {
  if (!productId || typeof productId !== 'string') {
    throw new Error("Product ID is required and must be a string");
  }
  if (quantity < 1) {
    throw new Error("Quantity must be at least 1");
  }
}

export async function createCheckoutSession(
  productId: string, 
  currency?: string, 
  isLive: boolean = false, 
  quantity: number = 1, 
  discountCode?: string, 
  customPrice?: number, 
  customerEmail?: string, 
  checkoutData?: any, 
  customFields?: any,
  aff?: string,
  checkoutId?: string
): Promise<CheckoutResponse> {
  try {
    validateCheckoutInput(productId, quantity);

    const apiUrl = isLive 
      ? (process.env.NEXT_PUBLIC_API_URL_LIVE || 'http://localhost:8000')
      : (process.env.NEXT_PUBLIC_API_URL_TEST || 'http://localhost:8000');
    const cookieStore = await cookies();
    const token = cookieStore.get(isLive ? 'solifyn_token_live' : 'solifyn_token_test')?.value;

    const response = await fetch(`${apiUrl}/checkout/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
      },
      body: JSON.stringify({
        productId,
        currency,
        quantity,
        discountCode,
        customPrice,
        customerEmail,
        checkoutData,
        customFields,
        aff,
        checkoutId
      }),
      next: { revalidate: 0 }
    });

    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({ message: 'API Error' }));
      throw new Error(errorBody.message || `Backend API Error: ${response.status}`);
    }

    return await response.json();
  } catch (error: any) {
    console.error("[CheckoutAction] Error:", error.message);
    return { error: error.message || 'Failed to create checkout session' };
  }
}

/**
 * [SECURE] Platform plan upgrade checkout.
 * The client only sends a semantic planId (e.g. "PRO").
 * The backend resolves the actual product ID internally — it is never exposed to the browser.
 * This prevents users from manipulating product IDs via DevTools (F12).
 */
export async function createUpgradeCheckout(
  planId: string,
  isLive: boolean = false,
  customerEmail?: string,
  upgradingBusinessId?: string,
): Promise<CheckoutResponse> {
  try {
    if (!planId || typeof planId !== 'string') {
      throw new Error('planId is required');
    }

    const apiUrl = isLive
      ? (process.env.NEXT_PUBLIC_API_URL_LIVE || 'http://localhost:8000')
      : (process.env.NEXT_PUBLIC_API_URL_TEST || 'http://localhost:8000');
    const cookieStore = await cookies();
    const token = cookieStore.get(isLive ? 'solifyn_token_live' : 'solifyn_token_test')?.value;

    const response = await fetch(`${apiUrl}/billing/upgrade`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        ...(upgradingBusinessId ? { 'x-business-id': upgradingBusinessId } : {}),
      },
      body: JSON.stringify({ planId, customerEmail, upgradingBusinessId }),
      next: { revalidate: 0 },
    });

    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({ message: 'API Error' }));
      throw new Error(errorBody.message || `Backend API Error: ${response.status}`);
    }

    return await response.json();
  } catch (error: any) {
    console.error('[UpgradeCheckout] Error:', error.message);
    return { error: error.message || 'Failed to create upgrade checkout session' };
  }
}


export async function createCollectionCheckoutSession(
  collectionId: string, 
  isLive: boolean = false, 
  quantity: number = 1, 
  discountCode?: string,
  customFields?: any,
  aff?: string
): Promise<CheckoutResponse> {
  try {
    if (!collectionId) throw new Error("Collection ID is required");

    const apiUrl = isLive 
      ? (process.env.NEXT_PUBLIC_API_URL_LIVE || 'http://localhost:8000')
      : (process.env.NEXT_PUBLIC_API_URL_TEST || 'http://localhost:8000');
    const cookieStore = await cookies();
    const token = cookieStore.get(isLive ? 'solifyn_token_live' : 'solifyn_token_test')?.value;

    const response = await fetch(`${apiUrl}/checkout/collection/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
      },
      body: JSON.stringify({
        collectionId,
        quantity,
        discountCode,
        customFields,
        aff
      }),
      next: { revalidate: 0 }
    });

    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({ message: 'API Error' }));
      throw new Error(errorBody.message || `Backend API Error: ${response.status}`);
    }

    return await response.json();
  } catch (error: any) {
    console.error("[CollectionCheckout] Error:", error.message);
    return { error: error.message || 'Failed to create collection checkout session' };
  }
}

export async function getCheckoutSession(id: string, isLive: boolean = false) {
  try {
    if (!id) throw new Error("Session ID is required");

    const apiUrl = isLive 
      ? (process.env.NEXT_PUBLIC_API_URL_LIVE || 'http://localhost:8000')
      : (process.env.NEXT_PUBLIC_API_URL_TEST || 'http://localhost:8000');
    const response = await fetch(`${apiUrl}/checkout/session/${id}`, {
      next: { revalidate: 0 }
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch session');
    }

    return await response.json();
  } catch (error: any) {
    console.error("[GetCheckoutSession] Error:", error.message);
    return { error: error.message || 'Failed to retrieve order details' };
  }
}
