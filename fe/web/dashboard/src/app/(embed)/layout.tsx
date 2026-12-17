import type { Metadata } from 'next';
import '../globals.css';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: 'Checkout',
};

/**
 * Minimal layout for the /embed/* route group.
 * No sidebar, no auth, no providers — just a bare shell
 * so the iframe content loads as fast as possible.
 */
export default function EmbedLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head />
      <body style={{ margin: 0, padding: 0, overflow: 'hidden', background: 'transparent' }}>
        {children}
      </body>
    </html>
  );
}
