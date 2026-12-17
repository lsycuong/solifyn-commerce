import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const acceptHeader = request.headers.get('accept') || '';
  
  if (acceptHeader.includes('text/markdown')) {
    const url = request.nextUrl.clone();
    
    // Rewrite homepage / to /index.md
    if (url.pathname === '/') {
      url.pathname = '/index.md';
      const response = NextResponse.rewrite(url);
      response.headers.set('Content-Type', 'text/markdown; charset=utf-8');
      // Approximate token count based on typical character length to satisfy x-markdown-tokens if requested
      response.headers.set('x-markdown-tokens', '350');
      return response;
    }
    
    // Rewrite other clean pages to their corresponding static markdown files in public/
    const path = url.pathname.replace(/\/$/, '');
    if (path === '/about' || path === '/pricing') {
      url.pathname = `${path}.md`;
      const response = NextResponse.rewrite(url);
      response.headers.set('Content-Type', 'text/markdown; charset=utf-8');
      response.headers.set('x-markdown-tokens', '280');
      return response;
    }
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/',
    '/about',
    '/pricing',
  ],
};
