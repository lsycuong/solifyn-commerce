const API_URL_LIVE = process.env.NEXT_PUBLIC_API_URL_LIVE || 'http://localhost:8000';
const API_URL_TEST = process.env.NEXT_PUBLIC_API_URL_TEST || 'http://localhost:8001';

// Server-side cookie retrieval requires next/headers
let cookies: any;
try {
  const { cookies: nextCookies } = require('next/headers');
  cookies = nextCookies;
} catch (e) {
  // next/headers only available in Next.js environment
}


export async function apiFetch(path: string, options: Omit<RequestInit, 'body'> & {
  body?: any,
  responseType?: 'json' | 'text' | 'blob',
  baseUrl?: string,
  isServer?: boolean,
  isPublic?: boolean
} = {}) {
  let token: string | undefined;
  let isLive = true;
  let businessId: string | undefined;

  const isServer = options.isServer ?? typeof window === 'undefined';

  const getCookieClient = (name: string) => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return undefined;
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop()?.split(';').shift();
    if (typeof localStorage !== 'undefined') {
      return localStorage.getItem(name) || undefined;
    }
    return undefined;
  };

  if (!isServer) {
    isLive = getCookieClient('solifyn_is_live') !== 'false';
    if (!options.isPublic) {
      token = getCookieClient(isLive ? 'solifyn_token_live' : 'solifyn_token_test');
      businessId = getCookieClient(isLive ? 'solifyn_active_business_id_live' : 'solifyn_active_business_id_test');
    }
  } else if (cookies) {
    try {
      const cookieStore = await cookies();
      isLive = cookieStore.get('solifyn_is_live')?.value !== 'false';
      if (!options.isPublic) {
        token = cookieStore.get(isLive ? 'solifyn_token_live' : 'solifyn_token_test')?.value;
        businessId = cookieStore.get(isLive ? 'solifyn_active_business_id_live' : 'solifyn_active_business_id_test')?.value;
      }
    } catch (e) {
      console.error("[apiFetch] Failed to get server-side cookies:", e);
    }
  }

  let BASE_URL = options.baseUrl || (isLive ? API_URL_LIVE : API_URL_TEST);
  if (!BASE_URL.endsWith('/v1')) {
    BASE_URL = BASE_URL.replace(/\/$/, '') + '/v1';
  }

  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
  const isBlob = typeof Blob !== 'undefined' && options.body instanceof Blob;

  const headers: Record<string, string> = {
    ...(isFormData || isBlob ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(businessId ? { 'x-business-id': businessId } : {}),
    ...(options.headers as Record<string, string>),
  };

  const body = options.body && typeof options.body === 'object' && !isFormData && !isBlob
    ? JSON.stringify(options.body)
    : options.body;

  const { responseType, isServer: _, ...fetchOptions } = options;

  const response = await fetch(`${BASE_URL}${path}`, {
    cache: 'no-store',
    ...fetchOptions,
    headers,
    body,
    ...(isServer ? { next: { revalidate: 0 } } : {}),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'An internal error occurred' }));

    if (!isServer && error.message &&
      (error.message.includes('Unauthorized') ||
        error.message.includes('Invalid Solifyn API Key') ||
        error.message.includes('Invalid Bearer Token'))) {
      window.dispatchEvent(new CustomEvent('dodo-key-error'));
    }

    if (!isServer && (response.status === 403 || response.status === 400) && error.message &&
      (error.message.includes('access to this business') ||
        error.message.includes('x-business-id header is required') ||
        error.message.includes('Forbidden') ||
        error.message.includes('not have access'))) {
      window.dispatchEvent(new CustomEvent('active-business-error'));
    }

    if (!isServer && (error.error === 'BUSINESS_NOT_FOUND_ON_WHOP' || (error.message && error.message.includes('BUSINESS_NOT_FOUND_ON_WHOP')))) {
      window.dispatchEvent(new CustomEvent('whop-deleted-business-error'));
    }

    const errObj = new Error(error.message || 'API request failed');
    (errObj as any).status = response.status;
    throw errObj;
  }

  if (responseType === 'blob') return response.blob();
  if (responseType === 'text') return response.text();

  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    return response.json();
  }

  return response.text();
}

export function getActiveSession() {
  const getCookie = (name: string) => {
    if (typeof document === 'undefined') return undefined;
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop()?.split(';').shift();
    return localStorage.getItem(name) || undefined;
  };

  const isLive = getCookie('solifyn_is_live') !== 'false';
  const token = getCookie(isLive ? 'solifyn_token_live' : 'solifyn_token_test') || null;
  const businessId = getCookie(isLive ? 'solifyn_active_business_id_live' : 'solifyn_active_business_id_test') || null;
  const apiUrl = (isLive ? API_URL_LIVE : API_URL_TEST).replace(/\/$/, "");

  return { isLive, token, businessId, apiUrl };
}

