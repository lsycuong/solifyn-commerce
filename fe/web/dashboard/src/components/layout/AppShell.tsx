"use client";

import { usePathname } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { CreateEntityDrawer } from "@/features/organizations/components/CreateEntityDrawer";
import { SetupGuide } from "./SetupGuide";
import { useUser } from "@/context/UserContext";
import { useSidebar } from "@/context/SidebarContext";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const fullPathname = usePathname();
  const locale = useLocale();
  const pathname = fullPathname.replace(new RegExp(`^/${locale}(?=/|$)`), "") || "/";
  const t = useTranslations('Navigation');
  const { user } = useUser();
  const { isMobileOpen, setIsMobileOpen, toggleMobileMenu, isAddModalOpen, setIsAddModalOpen } = useSidebar();

  const isAuthPage = pathname.startsWith("/signin") ||
    pathname.startsWith("/signup") ||
    pathname.startsWith("/onboarding") ||
    pathname.startsWith("/auth/") ||
    pathname.startsWith("/checkout") ||
    pathname.startsWith("/customer-portal/") ||
    pathname.startsWith("/download/") ||
    pathname.startsWith("/new") ||
    pathname.endsWith("/print") ||
    pathname === "/auth";

  if (isAuthPage) {
    return <>{children}</>;
  }

  const handleLogout = async () => {
    try {
      const liveUrl = process.env.NEXT_PUBLIC_API_URL_LIVE || 'http://localhost:8000';
      const testUrl = process.env.NEXT_PUBLIC_API_URL_TEST || 'http://localhost:8001';

      await Promise.allSettled([
        fetch(`${liveUrl}/auth/logout`, { method: 'POST', credentials: 'include' }),
        fetch(`${testUrl}/auth/logout`, { method: 'POST', credentials: 'include' })
      ]);
    } catch { }

    // Clear cookies
    document.cookie = "solifyn_token_live=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    document.cookie = "solifyn_token_test=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    document.cookie = "solifyn_active_business_id_live=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    document.cookie = "solifyn_active_business_id_test=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    localStorage.removeItem('solifyn_token_live');
    localStorage.removeItem('solifyn_token_test');
    localStorage.removeItem('solifyn_active_business_id_live');
    localStorage.removeItem('solifyn_active_business_id_test');
    window.location.href = `/signin`;
  };

  const AppLink = ({ href, className, children, onClick, ...props }: any) => {
    return <Link href={href} className={className} onClick={onClick} {...props}>{children}</Link>;
  };

  const tNav = (key: string) => t(key as any);

  return (
    <div className="flex h-screen bg-white dark:bg-[#0d0d0d] text-zinc-900 dark:text-zinc-200 font-sans transition-colors overflow-hidden">
      <Sidebar
        pathname={pathname}
        isMobileOpen={isMobileOpen}
        setIsMobileOpen={setIsMobileOpen}
        onAddBusinessClick={() => setIsAddModalOpen(true)}
        LinkComponent={AppLink}
        tNav={tNav}
      />
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto overflow-x-hidden">
        <Header
          user={user}
          pathname={pathname}
          currentLocale={locale}
          onLogout={handleLogout}
          onMenuToggle={toggleMobileMenu}
          LinkComponent={AppLink}
          tNav={tNav}
        />
        <div className="flex-1 px-4 lg:px-8 pb-8">
          {children}
        </div>
      </main>
      <CreateEntityDrawer
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={() => { }}
      />
      <SetupGuide />
    </div>
  );
}
