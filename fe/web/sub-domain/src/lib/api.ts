export const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export async function apiFetch(path: string, options: Omit<RequestInit, 'body'> & { body?: any, responseType?: 'json' | 'text' | 'blob' } = {}) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('customer_token') : null;

  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
  const isBlob = typeof Blob !== 'undefined' && options.body instanceof Blob;

  const headers: Record<string, string> = {
    ...(isFormData || isBlob ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers as Record<string, string>),
  };

  const body = options.body && typeof options.body === 'object' && !isFormData && !isBlob
    ? JSON.stringify(options.body)
    : options.body;

  const { responseType, ...fetchOptions } = options;

  let resolvedBaseUrl = BASE_URL;
  if (!resolvedBaseUrl.endsWith('/v1')) {
    resolvedBaseUrl = resolvedBaseUrl.replace(/\/$/, '') + '/v1';
  }

  const response = await fetch(`${resolvedBaseUrl}${path}`, {
    cache: 'no-store',
    ...fetchOptions,
    headers,
    body,
    credentials: 'include',
  });

  if (!response.ok) {
    if (response.status === 401 && typeof window !== 'undefined' && !path.includes('/login')) {
      localStorage.removeItem('customer_token');
    }
    const errorData = await response.json().catch(() => ({ message: 'An alternative error occurred' }));
    const error: any = new Error(errorData.message || 'API request failed');
    error.status = response.status;
    error.data = errorData;
    throw error;
  }

  if (responseType === 'blob') {
    return response.blob();
  }

  if (responseType === 'text') {
    return response.text();
  }

  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    return response.json();
  }
  
  return response.text();
}
