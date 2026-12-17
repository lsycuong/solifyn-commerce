'use client';

import { Search, Moon, Sun, Bell, Menu } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { HeaderSearch } from "./Header/header-search.client";
import { UserMenu } from "./Header/user-menu.client";
import { LanguageMenu } from "./Header/language-menu.client";

export interface HeaderUser {
  storeName?: string;
  businessAvatarUrl?: string;
  avatarUrl?: string;
  email?: string;
  isLive?: boolean;
}

export interface HeaderProps {
  user?: HeaderUser | null;
  pathname: string;
  currentLocale?: string;
  onLogout?: () => void;
  LinkComponent?: React.ComponentType<{ href: string; className?: string; onClick?: () => void; onMouseEnter?: () => void; children: React.ReactNode }>;
  onMenuToggle?: () => void;
  pageTitle?: string;
  tNav?: (key: string) => string;
}

const DefaultLink = ({ href, className, children, onClick, ...props }: any) => (
  <a href={href} className={className} onClick={onClick} {...props}>{children}</a>
);

export function Header({
  user,
  pathname,
  currentLocale = 'en',
  onLogout,
  LinkComponent = DefaultLink,
  onMenuToggle,
  pageTitle,
  tNav = (key: string) => key,
}: HeaderProps) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setIsSearchOpen((open) => !open);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const getPageTitle = () => {
    if (pageTitle) return pageTitle;
    const cleanPath = pathname?.replace(/^\/[a-z]{2}(-[a-zA-Z]{2})?(?=\/|$)/, '') || '/';
    const segments = cleanPath.split('/').filter(Boolean);
    if (segments.length === 0) return tNav('dashboard');

    const parent = segments[0];
    const child = segments[1];

    if (parent === "build-store" || parent === "builder" || parent === "edit-store") return tNav('storefrontSub.edit');
    if (parent === "get-started") return tNav('getStarted');
    if (parent === "pricing") return tNav('pricing');
    if (parent === "design") return tNav('design');
    if (parent === "entitlements") return tNav('entitlements') || "Entitlements";

    if (parent === "products") {
      if (!child) return tNav('products');
      if (child === "meters") return tNav('productsSub.meters');
      if (child === "collections") return tNav('productsSub.collections');
      if (child === "addons") return tNav('productsSub.addons');
      if (child === "checkout-links") return tNav('productsSub.checkout-links');
      if (child === "archived") return tNav('productsSub.archived') || "Archived";
      if (child === "create") return tNav('productsSub.create') || "Create Product";
      if (child === "edit" || segments[2] === "edit") return tNav('productsSub.edit') || "Edit Product";
      return tNav('productsSub.details') || "Product Details";
    }

    if (parent === "sales") {
      if (!child) return tNav('sales');
      if (child === "subscriptions") {
        if (segments[2]) return tNav('salesSub.details') || "Subscription Details";
        return tNav('salesSub.subscriptions');
      }
      if (child === "licenses") return tNav('salesSub.licenseKeys');
      if (child === "discounts") return tNav('salesSub.discounts');
      if (child === "customers") return tNav('salesSub.customers');
    }

    if (parent === "transactions") {
      if (!child) return tNav('transactions');
      if (child === "payments") return tNav('transactionsSub.payments');
      if (child === "refunds") return tNav('transactionsSub.refunds');
      if (child === "refund-requests") return tNav('transactionsSub.refundRequests') || "Refund Requests";
      if (child === "disputes") return tNav('transactionsSub.disputes');
    }

    if (parent === "payouts") {
      if (!child) return tNav('payouts');
      if (child === "balances") return tNav('payoutsSub.balances');
      return tNav('payoutsSub.payouts');
    }

    if (parent === "developer") {
      if (!child) return tNav('developer');
      if (child === "api-keys") return tNav('developerSub.apiKeys');
      if (child === "webhooks") return tNav('developerSub.webhooks');
    }

    if (parent === "support") {
      if (!child) return tNav('support');
      if (child === "tickets") return tNav('supportSub.tickets');
    }

    if (parent === "settings") {
      if (!child) return tNav('settings');
      if (child === "account") return tNav('settingsSub.account') || "Account Settings";
      if (child === "billing") return tNav('settingsSub.billing') || "Billing & Plans";
      if (child === "business") return tNav('settingsSub.business') || "Business Settings";
      if (child === "communication") return tNav('settingsSub.communication') || "Communications";
      if (child === "recovery") return tNav('settingsSub.recovery') || "Recovery & Fraud";
      if (child === "team") return tNav('settingsSub.team') || "Team Management";
    }

    if (parent === "manage-store") {
      if (!child) return tNav('storefrontSub.edit');
      if (child === "config") return tNav('storefrontSub.config');
      if (child === "chat") return tNav('storefrontSub.chat');
    }

    return tNav(parent);
  };

  const handleThemeToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    const isToDark = theme === "light";
    const newTheme = isToDark ? "dark" : "light";
    if (!document.startViewTransition) { setTheme(newTheme); return; }
    const transitionClass = isToDark ? 'theme-transition-to-dark' : 'theme-transition-to-light';
    document.documentElement.classList.add(transitionClass);
    const transition = document.startViewTransition(() => setTheme(newTheme));
    transition.finished.finally(() => document.documentElement.classList.remove(transitionClass));
  };

  const handleLogoutAction = () => {
    if (onLogout) {
      onLogout();
    } else if (typeof window !== 'undefined') {
      document.cookie = "solifyn_token_live=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
      document.cookie = "solifyn_token_test=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
      document.cookie = "solifyn_active_business_id_live=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
      document.cookie = "solifyn_active_business_id_test=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
      localStorage.removeItem('solifyn_token_live');
      localStorage.removeItem('solifyn_token_test');
      localStorage.removeItem('solifyn_active_business_id_live');
      localStorage.removeItem('solifyn_active_business_id_test');
      window.location.href = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/signin`;
    }
  };

  return (
    <header className="h-20 flex items-center px-4 lg:px-8 justify-between shrink-0 transition-colors bg-white dark:bg-[#0d0d0d] z-30">
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuToggle}
          className="lg:hidden h-11 w-11 flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-200 bg-zinc-50 dark:bg-zinc-200/[0.03] rounded-lg border border-zinc-300 dark:border-white/10"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="hidden sm:block text-lg lg:text-xl text-zinc-900 dark:text-zinc-200 tracking-tight truncate max-w-[120px] sm:max-w-none">
          {getPageTitle()}
        </h1>
      </div>

      <div className="flex items-center gap-2 lg:gap-5">
        <div
          onClick={() => setIsSearchOpen(true)}
          className="relative flex items-center group cursor-pointer"
        >
          <Search className={`w-4 h-4 text-zinc-400 absolute z-10 ${currentLocale === 'ar' ? 'right-[14px] lg:right-4' : 'left-[14px] lg:left-4'}`} />
          <div className="h-11 w-11 lg:h-9 lg:w-72 lg:px-10 border border-zinc-300 dark:border-white/10 rounded-lg text-zinc-400 group-hover:bg-white dark:group-hover:bg-white/[0.03] transition-all flex items-center justify-center lg:justify-start">
            <span className="hidden lg:inline">{tNav('searchPlaceholder') || "Search..."}</span>
          </div>
          <div className={`hidden lg:flex absolute items-center gap-1 text-[12px] border border-zinc-300 dark:border-white/10 px-1.5 py-0.5 bg-white dark:bg-zinc-200/[0.05] rounded-md ${currentLocale === 'ar' ? 'left-[6px]' : 'right-[6px]'}`}>
            <span className="text-zinc-400">Crt + K</span>
          </div>
        </div>

        <div className={`flex items-center gap-2 lg:gap-3 border-zinc-300 dark:border-white/10 ${currentLocale === 'ar' ? 'border-r pr-2 lg:pr-5' : 'border-l pl-2 lg:pl-5'}`}>
          <LanguageMenu currentLocale={currentLocale} />

          <button onClick={handleThemeToggle} className="group h-11 w-11 lg:h-auto lg:w-auto flex items-center justify-center lg:p-2 cursor-pointer text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-200 bg-zinc-100 dark:bg-zinc-200/[0.05] hover:bg-zinc-100 dark:hover:bg-white/[0.06] rounded-md transition-all border border-transparent hover:border-zinc-300 dark:hover:border-white/10">
            {mounted && theme === "dark" ? (
              <Sun className="w-4.5 h-4.5 transition-transform duration-500 group-hover:rotate-[360deg]" />
            ) : (
              <Moon className="w-4.5 h-4.5 transition-transform duration-1000 group-hover:rotate-[360deg]" />
            )}
          </button>

          <button className="group h-11 w-11 lg:h-auto lg:w-auto flex items-center justify-center lg:p-2 cursor-pointer text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-200 bg-zinc-100 dark:bg-zinc-200/[0.05] hover:bg-zinc-100 dark:hover:bg-white/[0.06] rounded-md transition-all border border-transparent hover:border-zinc-300 dark:hover:border-white/10">
            <Bell className="w-4.5 h-4.5" />
          </button>

          <UserMenu user={user} tNav={tNav} onLogout={handleLogoutAction} LinkComponent={LinkComponent} />
        </div>
      </div>

      <HeaderSearch isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} tNav={tNav} LinkComponent={LinkComponent} />
    </header>
  );
}
