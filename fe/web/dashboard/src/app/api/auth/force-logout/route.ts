import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { NextRequest } from 'next/server';

/**
 * Route Handler — called by api-server.ts when a 401 is detected during SSR.
 *
 * Why a Route Handler and not a Server Component?
 * Next.js only allows cookie *mutations* (delete/set) from Server Actions and
 * Route Handlers. Calling cookieStore.delete() from a plain Server Component
 * silently fails (the error is: "Cookies can only be modified in a Server
 * Action or Route Handler"), leaving the stale token cookie in place.
 * That causes a redirect loop:
 *   SSR 401 → redirect /signin (cookie still present) → UserContext sees token
 *   → bounces back to / → SSR 401 again → ...
 *
 * This endpoint clears the session cookies and then redirects to /signin,
 * breaking the loop cleanly.
 */
export async function GET(_req: NextRequest) {
  const cookieStore = await cookies();
  cookieStore.delete('solifyn_token_live');
  cookieStore.delete('solifyn_token_test');
  cookieStore.delete('solifyn_token');
  cookieStore.delete('solifyn_active_business_id_live');
  cookieStore.delete('solifyn_active_business_id_test');
  cookieStore.delete('solifyn_active_business_id');
  redirect('/signin');
}
