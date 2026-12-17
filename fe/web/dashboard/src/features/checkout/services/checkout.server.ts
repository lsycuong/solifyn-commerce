import { apiFetch } from '@/lib/api-server';
import type {
  CheckoutItemResult,
  DiscountValidation,
  PricePreviewResult,
  CheckoutSession,
  CheckoutLinkData
} from '../types';

export async function getCheckoutItem(id: string, apiUrl: string): Promise<CheckoutItemResult | null> {
  try {
    const productRes = await apiFetch(`/products/details/${id}`, { baseUrl: apiUrl, isPublic: true });
    return { type: 'product', data: productRes };
  } catch (e) {
    try {
      const collectionRes = await apiFetch(`/collections/details/${id}`, { baseUrl: apiUrl, isPublic: true });
      if (collectionRes.status === 'PENDING') {
        const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000);
        if (new Date(collectionRes.createdAt) < fifteenMinutesAgo) {
          return { type: 'error', message: 'Checkout session has expired' };
        }
      }
      return { type: 'collection', data: collectionRes };
    } catch (err) {
      return null;
    }
  }
}

export async function validateDiscount(businessId: string, code: string, livemode: boolean, apiUrl: string): Promise<DiscountValidation | null> {
  try {
    return await apiFetch(`/discounts/validate?code=${code}&businessId=${businessId}&livemode=${livemode}`, { baseUrl: apiUrl, isPublic: true });
  } catch {
    return null;
  }
}

export async function fetchSessionStatus(checkoutId: string, apiUrl: string): Promise<CheckoutSession | null> {
  try {
    return await apiFetch(`/checkout/session/${checkoutId}`, { baseUrl: apiUrl, isPublic: true });
  } catch {
    return null;
  }
}

export async function fetchPricePreview(productId: string, currency: string, discount: string, qty: number, customPrice: string, addons: string, apiUrl: string): Promise<PricePreviewResult | null> {
  try {
    const customPriceParam = customPrice ? `&customPrice=${customPrice}` : '';
    const addonsParam = addons ? `&addons=${addons}` : '';
    return await apiFetch(`/checkout/price-preview?productId=${productId}&currency=${currency}&discount=${discount}&qty=${qty}${customPriceParam}${addonsParam}`, { baseUrl: apiUrl, isPublic: true });
  } catch {
    return null;
  }
}

export async function fetchCheckoutLink(linkId: string, apiUrl: string): Promise<CheckoutLinkData | null> {
  try {
    return await apiFetch(`/checkout-links/${linkId}`, { baseUrl: apiUrl, isPublic: true });
  } catch {
    return null;
  }
}
