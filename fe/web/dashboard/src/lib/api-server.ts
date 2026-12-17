import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { apiFetch as baseApiFetch } from './api';

export async function apiFetch(path: string, options: any = {}) {
  const isPublic = options.isPublic ?? false;
  let token: string | undefined;
  let isLive = true;
  let businessId: string | undefined;

  if (!isPublic) {
    const cookieStore = await cookies();
    isLive = cookieStore.get('solifyn_is_live')?.value !== 'false';
    token = cookieStore.get(isLive ? 'solifyn_token_live' : 'solifyn_token_test')?.value;
    businessId = cookieStore.get(isLive ? 'solifyn_active_business_id_live' : 'solifyn_active_business_id_test')?.value;
  }

  // Fallback: If businessId is missing on server, try to get it from user profile
  if (!businessId && token && !path.includes('/auth/me')) {
    try {
      const userData = await baseApiFetch('/auth/me', {
        headers: { Authorization: `Bearer ${token}` },
        baseUrl: options.baseUrl || (isLive ? process.env.NEXT_PUBLIC_API_URL_LIVE : process.env.NEXT_PUBLIC_API_URL_TEST) || 'http://localhost:8000',
        isServer: true
      });
      if (userData?.businesses?.length > 0) {
        businessId = userData.businesses[0].id;
        console.log(`[Server API Fetch] Resolved missing Biz ID: ${businessId}`);
      }
    } catch (e) {
      console.error("[Server API Fetch] Failed to resolve fallback Biz ID");
    }
  }

  const baseUrl = options.baseUrl || (isLive ? process.env.NEXT_PUBLIC_API_URL_LIVE : process.env.NEXT_PUBLIC_API_URL_TEST) || 'http://localhost:8000';
  const start = Date.now();

  console.log(`[Server API Fetch] ${path} | Biz: ${businessId || 'MISSING'}`);

  let shouldRedirectToOnboarding = false;
  let shouldRedirectToForceLogout = false;

  try {
    const result = await baseApiFetch(path, {
      ...options,
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(businessId ? { 'x-business-id': businessId } : {}),
        ...options.headers,
      },
      baseUrl,
      isServer: true,
    });

    const duration = Date.now() - start;
    const isDev = process.env.NODE_ENV === 'development';

    if (isDev) {
      const dataStr = JSON.stringify(result);
      const preview = dataStr.length > 500 ? dataStr.substring(0, 500) + "..." : dataStr;
      console.log(`[Server API Result] ${path} (${duration}ms) | Data:`, preview);
    } else {
      console.log(`[Server API Success] ${path} (${duration}ms)`);
    }

    return result;
  } catch (error: any) {
    if (isRedirectError(error)) {
      throw error;
    }
    const duration = Date.now() - start;
    
    // Suppress logs for public 404s (common in checkout when probing product vs collection)
    const is404 = error?.message?.toLowerCase().includes('not found') || error?.status === 404;
    const shouldLog = !(isPublic && is404);

    if (shouldLog) {
      console.error(`[Server API ERROR] ${path} (${duration}ms) |`, error);
    }

    let isFallback401 = false;

    // Self-healing fallback if the business ID cookie is stale or unauthorized (Forbidden)
    if (!isPublic && (error?.status === 403 || error?.status === 400 || error?.message?.includes('access to this business') || error?.message?.includes('x-business-id header is required'))) {
      console.warn(`[Server API Fetch] Stale or unauthorized Business ID detected (${businessId}). Attempting self-healing fallback...`);
      try {
        const userData = await baseApiFetch('/auth/me', {
          headers: { Authorization: `Bearer ${token}` },
          baseUrl,
          isServer: true
        });
        
        if (userData?.businesses?.length > 0) {
          const fallbackBizId = userData.businesses[0].id;
          console.log(`[Server API Fetch] Self-healing succeeded. Retrying request with fallback Biz ID: ${fallbackBizId}`);
          
          // Retry the baseApiFetch with the new businessId
          const result = await baseApiFetch(path, {
            ...options,
            headers: {
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
              'x-business-id': fallbackBizId,
              ...options.headers,
            },
            baseUrl,
            isServer: true,
          });
          
          // Attempt to update the cookie for subsequent requests
          try {
            const cookieStore = await cookies();
            const currentIsLive = cookieStore.get('solifyn_is_live')?.value !== 'false';
            cookieStore.set(currentIsLive ? 'solifyn_active_business_id_live' : 'solifyn_active_business_id_test', fallbackBizId, { path: '/' });
          } catch (cookieErr) {
            // Read-only context in some Server Components, completely fine
          }
          
          return result;
        } else {
          // If the user has no businesses left (e.g. all businesses deleted/removed)
          // Redirect them to onboarding to create a business
          console.log(`[Server API Fetch] User has no businesses. Redirecting to onboarding...`);
          shouldRedirectToOnboarding = true;
        }
      } catch (fallbackErr: any) {
        if (fallbackErr?.message === 'NEXT_REDIRECT' || fallbackErr?.digest?.startsWith('NEXT_REDIRECT') || fallbackErr?.name === 'RedirectError') {
          throw fallbackErr;
        }
        if (fallbackErr?.status === 401 || fallbackErr?.message?.includes('Unauthorized')) {
          isFallback401 = true;
        }
        console.error("[Server API Fetch] Self-healing fallback failed:", fallbackErr);
      }
    }

    // Handle 401 Unauthorized — redirect through the force-logout Route Handler.
    // IMPORTANT: We cannot delete cookies here because this is a Server Component context;
    // cookie mutations are only allowed from Route Handlers and Server Actions.
    // The Route Handler at /api/auth/force-logout deletes the cookies and then
    // redirects to /signin, breaking any potential redirect loop.
    const isUnauthorized = error?.status === 401 || 
      error?.message?.includes('Unauthorized') || 
      error?.message?.includes('Authentication required') || 
      isFallback401;

    if (!isPublic && isUnauthorized) {
      shouldRedirectToForceLogout = true;
    } else if (!shouldRedirectToOnboarding) {
      throw error;
    }
  }

  if (shouldRedirectToOnboarding) {
    redirect('/onboarding');
  }

  if (shouldRedirectToForceLogout) {
    redirect('/api/auth/force-logout');
  }
}

export function isRedirectError(error: any): boolean {
  return (
    error?.message === 'NEXT_REDIRECT' ||
    error?.digest?.startsWith('NEXT_REDIRECT') ||
    error?.name === 'RedirectError'
  );
}
