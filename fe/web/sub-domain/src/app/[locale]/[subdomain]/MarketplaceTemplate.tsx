'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Sun, Moon } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { useTheme } from "next-themes";
import { apiFetch } from '@/lib/api';
import { toast } from 'sonner';
import { CheckoutModal } from '@/components/CheckoutModal';
import { SocialIcon } from './components/SocialIcon';
import { ProductCard } from './components/ProductCard';
import { StorefrontChat } from './components/StorefrontChat';
import { StorefrontAffiliate } from './components/StorefrontAffiliate';
import { StorefrontFeed } from './components/StorefrontFeed';
import { useParams } from 'next/navigation';
import { AuthModal } from '@/components/AuthModal';
import { Link } from '@/i18n/routing';
import { LanguageMenu } from './components/LanguageMenu';
import { useTranslations } from 'next-intl';

interface MarketplaceTemplateProps {
  merchant: any;
  products: any[];
}

export default function MarketplaceTemplate({ merchant, products: rawProducts }: MarketplaceTemplateProps) {
  const t = useTranslations('Storefront');
  const [activeTab, setActiveTab] = useState<'store' | 'community' | 'chat' | 'affiliate'>('community');
  const [selectedProductForCheckout, setSelectedProductForCheckout] = useState<any | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [checkoutUrl, setCheckoutUrl] = useState<string>('');
  const [loadingCheckout, setLoadingCheckout] = useState<string | null>(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Pagination for Store
  const [currentPage, setCurrentPage] = useState(1);
  const productsPerPage = 12;

  const { locale } = useParams();
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<any | null>(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [loadingPortal, setLoadingPortal] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const getCookie = (name: string): string | null => {
    if (typeof document === 'undefined') return null;
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop()?.split(';').shift() || null;
    return null;
  };

  useEffect(() => {
    setMounted(true);
    let tkn = localStorage.getItem("customer_token");
    if (!tkn) {
      tkn = getCookie("customer_token");
      if (tkn) {
        localStorage.setItem("customer_token", tkn);
      }
    }
    setToken(tkn);
    if (!tkn) {
      setIsLoadingProfile(false);
    }
  }, []);

  useEffect(() => {
    if (token) {
      setIsLoadingProfile(true);
      apiFetch('/auth/me')
        .then((profile) => {
          setUser(profile);
        })
        .catch((err) => {
          console.error("Failed to fetch user profile", err);
          if (err.status === 401) {
            localStorage.removeItem("customer_token");
            setToken(null);
            setUser(null);
          }
        })
        .finally(() => {
          setIsLoadingProfile(false);
        });
    } else {
      setUser(null);
      setIsLoadingProfile(false);
    }
  }, [token]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleAuthSuccess = (tkn: string) => {
    setToken(tkn);
    toast.success(t('loginSuccess'));
  };

  const handleLogout = async () => {
    try {
      await apiFetch('/auth/logout', { method: 'POST' });
    } catch (e) {
      console.error("Logout API error:", e);
    }
    localStorage.removeItem("customer_token");
    document.cookie = "customer_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    if (typeof window !== 'undefined' && window.location.hostname.includes('.') && !window.location.hostname.includes('localhost') && !/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(window.location.hostname)) {
      const rootDomain = window.location.hostname.split('.').slice(-2).join('.');
      document.cookie = `customer_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=.${rootDomain}`;
    }
    setToken(null);
    setUser(null);
    setIsMenuOpen(false);
    toast.success(t('logoutSuccess'));
  };

  const handleOpenCustomerPortal = async () => {
    if (loadingPortal) return;
    setLoadingPortal(true);
    try {
      const res = await apiFetch('/customers/customer-portal/session', {
        method: 'POST',
        body: { businessId: merchant?.id },
      });
      if (res && res.token) {
        const portalBaseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3002';
        window.open(`${portalBaseUrl}/${locale || 'vi'}/customer-portal/${res.token}`, '_blank');
      } else {
        toast.error('Failed to generate customer portal session.');
      }
    } catch (e: any) {
      console.error(e);
      toast.error(e.message || 'Failed to open billing portal.');
    } finally {
      setLoadingPortal(false);
    }
  };

  const renderAuthButton = () => {
    if (!mounted || isLoadingProfile) {
      return (
        <div className="w-[80px] h-9 bg-zinc-200/60 dark:bg-zinc-800/60 animate-pulse rounded-md" />
      );
    }

    if (!token || !user) {
      return (
        <button
          onClick={() => setIsAuthOpen(true)}
          className="flex items-center gap-1.5 px-3 py-2 bg-zinc-900 dark:bg-zinc-200 text-zinc-200 dark:text-zinc-950 hover:bg-zinc-800 dark:hover:bg-zinc-100 rounded-md transition-all cursor-pointer whitespace-nowrap flex-shrink-0"
        >
          <LucideIcons.User className="w-4 h-4" />
          <span>{t('login')}</span>
        </button>
      );
    }

    const displayName = user.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : (user.email || 'User');

    return (
      <div className="relative" ref={dropdownRef}>
        <button
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="flex items-center gap-1.5 px-3 py-1 border border-zinc-200 dark:border-zinc-800  text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-200 hover:border-zinc-300 dark:hover:border-zinc-700 rounded-md transition-all text-xs font-semibold cursor-pointer whitespace-nowrap flex-shrink-0"
        >
          <div className="w-6.5 h-6.5 text-sm rounded-full bg-zinc-200 dark:bg-zinc-800 flex items-center justify-center  text-zinc-500 dark:text-zinc-400 uppercase">
            {displayName.charAt(0)}
          </div>
          <span className="max-w-[100px] truncate">{displayName}</span>
          <LucideIcons.ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isMenuOpen ? 'rotate-180' : ''}`} />
        </button>

        {isMenuOpen && (
          <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-zinc-950 rounded-lg border border-zinc-200 dark:border-zinc-800 shadow-xl p-1 z-50 animate-in fade-in slide-in-from-top-1 duration-150">
            <button
              onClick={handleOpenCustomerPortal}
              disabled={loadingPortal}
              className="flex items-center w-full rounded-md gap-2 px-3 py-2 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors text-left cursor-pointer disabled:opacity-50 font-semibold"
            >
              {loadingPortal ? (
                <LucideIcons.Loader2 className="w-3.5 h-3.5 text-zinc-500 animate-spin" />
              ) : (
                <LucideIcons.LayoutDashboard className="w-3.5 h-3.5 text-zinc-500" />
              )}
              <span>{t('portal')}</span>
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center rounded-md gap-2 w-full px-3 py-2 text-red-650 hover:bg-red-500/5 dark:text-red-400 transition-colors text-left border-t border-zinc-100 dark:border-zinc-900 mt-1 pt-2 cursor-pointer font-medium"
            >
              <LucideIcons.LogOut className="w-3.5 h-3.5" />
              <span>{t('logout')}</span>
            </button>
          </div>
        )}
      </div>
    );
  };

  const products = rawProducts.filter(p => p.isListed !== false);
  const latestProducts = products.slice(0, 3);
  const totalPages = Math.ceil(products.length / productsPerPage);
  const currentProducts = products.slice((currentPage - 1) * productsPerPage, currentPage * productsPerPage);

  const config = merchant?.storePage?.config || merchant?.config || {};
  const merchantInfo = {
    name: config?.content?.nav?.storeName || merchant?.storeName || merchant?.title || merchant?.name || 'Official Store',
    bio: config?.content?.hero?.subtitle || merchant?.seoDescription || merchant?.description || 'Welcome to our official marketplace.',
    avatar: merchant?.avatarUrl || config?.theme?.avatarImage || merchant?.logoUrl || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80',
    banner: merchant?.bannerUrl || config?.theme?.bannerImage || 'https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?w=1200&auto=format&fit=crop&q=80',
    socialLinks: (merchant?.socialLinks || []) as { platform: string; url: string }[],
  };

  const handleBuyProduct = async (product: any) => {
    const basePrice = Number(product.price || 0);
    const discountPercent = Number(product.discount || 0);
    const finalPrice = discountPercent > 0 ? basePrice * (1 - discountPercent / 100) : basePrice;
    const isProductFree = product.isFree || finalPrice === 0;

    if (isProductFree) {
      setSessionId("free_checkout");
      setCheckoutUrl("");
      setSelectedProductForCheckout(product);
      setIsCheckoutOpen(true);
      return;
    }

    setLoadingCheckout(product.id);
    try {
      const aff = localStorage.getItem('solifyn_aff') || undefined;
      const res = await apiFetch('/checkout/create', {
        method: 'POST',
        body: { productId: product.id, quantity: 1, aff },
      });
      if (res.error) {
        toast.error(res.error);
      } else if (res.isFree || res.status === 'completed') {
        // Free product: backend completes immediately, show success directly
        toast.success(t('productDetail.purchaseSuccess'));
      } else if (res.session_id || res.whopSessionId) {
        setSessionId(res.session_id || res.whopSessionId);
        setCheckoutUrl(res.checkout_url || '');
        setSelectedProductForCheckout(product);
        setIsCheckoutOpen(true);
      } else {
        toast.error(t('productDetail.checkoutError'));
      }
    } catch (e: any) {
      toast.error(e.message || t('productDetail.purchaseError'));
    } finally {
      setLoadingCheckout(null);
    }
  };

  const handleThemeToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    const newTheme = theme === "light" ? "dark" : "light";
    if (!document.startViewTransition) {
      setTheme(newTheme);
      return;
    }
    const transitionClass = theme === "light" ? 'theme-transition-to-dark' : 'theme-transition-to-light';
    document.documentElement.classList.add(transitionClass);
    const transition = document.startViewTransition(() => setTheme(newTheme));
    transition.finished.finally(() => {
      document.documentElement.classList.remove(transitionClass);
    });
  };

  return (
    <div className="min-h-screen pb-20 bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 font-sans selection:bg-zinc-800 selection:text-zinc-200 antialiased">
      {/* Banner */}
      <div className="w-full h-64 md:h-100 relative bg-zinc-100 dark:bg-zinc-950 overflow-hidden">
        <img src={merchantInfo.banner} alt={merchantInfo.name} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-white dark:from-zinc-950 via-transparent to-transparent" />
      </div>

      {/* Merchant Info Area */}
      <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 relative z-10">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 pb-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4 flex-1">
            <div className="w-24 h-24 rounded-2xl overflow-hidden border-2 border-white dark:border-zinc-950 bg-zinc-100 dark:bg-zinc-950 shadow-2xl p-1 bg-gradient-to-br from-zinc-200 to-zinc-300 dark:from-zinc-700 dark:to-zinc-900">
              <img src={merchantInfo.avatar} alt={merchantInfo.name} className="w-full h-full object-cover rounded-xl" />
            </div>
            <div className="space-y-1.5 flex-1 w-full text-left">
              <div className="flex items-center justify-between w-full">
                <h1 className="text-xl tracking-tight text-zinc-900 dark:text-zinc-200">{merchantInfo.name}</h1>
                <div className="flex items-center gap-2 sm:hidden">
                  <button onClick={handleThemeToggle} className="group p-2 cursor-pointer text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-200 bg-zinc-100 dark:bg-zinc-200/[0.05] rounded-md border border-transparent hover:border-zinc-350 dark:hover:border-white/10">
                    {mounted && theme === "dark" ? <Sun className="w-4.5 h-4.5 transition-transform duration-500 group-hover:rotate-[360deg]" /> : <Moon className="w-4.5 h-4.5 transition-transform duration-1000 group-hover:rotate-[360deg]" />}
                  </button>
                  {renderAuthButton()}
                </div>
              </div>
              <p className="text-zinc-600 dark:text-zinc-400 font-light leading-relaxed">{merchantInfo.bio}</p>
              <div className="flex items-center justify-between gap-2 pt-2 w-full">
                <div className="grid grid-cols-4 gap-2">
                  {merchantInfo.socialLinks.map((link, idx) => (
                    <a key={idx} href={link.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 px-2 py-1 rounded border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/50 text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-200 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all text-xs">
                      <SocialIcon platform={link.platform} />
                      <span className="opacity-70">{link.platform}</span>
                    </a>
                  ))}
                </div>
                <div className="hidden sm:flex items-center gap-2">
                  <button onClick={handleThemeToggle} className="group p-2 cursor-pointer text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-200 bg-zinc-100 dark:bg-zinc-200/[0.05] rounded-md border border-transparent hover:border-zinc-350 dark:hover:border-white/10">
                    {mounted && theme === "dark" ? <Sun className="w-4.5 h-4.5 transition-transform duration-500 group-hover:rotate-[360deg]" /> : <Moon className="w-4.5 h-4.5 transition-transform duration-1000 group-hover:rotate-[360deg]" />}
                  </button>
                  {renderAuthButton()}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center justify-between mt-6 border-b border-zinc-200 dark:border-zinc-800 w-full">
          <div className="flex gap-6">
            {[
              { id: 'community', label: t('tabs.community') },
              { id: 'store', label: t('tabs.store') },
              { id: 'chat', label: t('tabs.chat') },
              { id: 'affiliate', label: t('tabs.affiliate') }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                // Thêm -mb-[1px] để border-b của button active đè khít lên border-b của thẻ cha
                className={`pb-4 border-b-2 -mb-[1px] transition-all duration-200 ${activeTab === tab.id
                  ? 'border-zinc-900 dark:border-white text-zinc-900 dark:text-zinc-200'
                  : 'border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                  }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        <div className="py-8 w-full">
          <div className={activeTab === 'store' ? '' : 'hidden'}>
            <div className="space-y-10 w-full max-w-5xl mx-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {currentProducts.map((product) => (
                  <ProductCard key={product.id} product={product} onBuyNow={handleBuyProduct} loading={loadingCheckout === product.id} />
                ))}
              </div>
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-8 border-t border-zinc-100 dark:border-zinc-900">
                  <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="p-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 disabled:opacity-30 hover:bg-zinc-105 dark:hover:bg-zinc-900 transition-all">
                    <LucideIcons.ChevronLeft className="w-5 h-5" />
                  </button>
                  <div className="flex items-center gap-1.5">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                      <button key={page} onClick={() => setCurrentPage(page)} className={`w-10 h-10 rounded-lg text-sm transition-all font-medium ${currentPage === page ? 'bg-zinc-900 dark:bg-zinc-200 text-zinc-200 dark:text-zinc-950 shadow-lg' : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900'}`}>
                        {page}
                      </button>
                    ))}
                  </div>
                  <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="p-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 disabled:opacity-30 hover:bg-zinc-105 dark:hover:bg-zinc-900 transition-all">
                    <LucideIcons.ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className={activeTab === 'community' ? '' : 'hidden'}>
            <StorefrontFeed
              merchant={merchant}
              latestProducts={latestProducts}
              onBuyNow={handleBuyProduct}
              loadingCheckout={loadingCheckout}
              isLoggedIn={!!token}
              onRequireAuth={() => setIsAuthOpen(true)}
            />
          </div>

          {/* Chat: always mounted to prevent remount flicker */}
          <div className={activeTab === 'chat' ? '' : 'hidden'}>
            <StorefrontChat merchant={merchant} activeTab={activeTab} />
          </div>

          <div className={activeTab === 'affiliate' ? '' : 'hidden'}>
            <StorefrontAffiliate merchant={merchant} />
          </div>
        </div>
      </div>

      {sessionId && selectedProductForCheckout && (
        <CheckoutModal
          isOpen={isCheckoutOpen}
          onClose={() => {
            setIsCheckoutOpen(false);
            setSessionId(null);
            setSelectedProductForCheckout(null);
          }}
          product={selectedProductForCheckout}
          sessionId={sessionId}
          checkoutUrl={checkoutUrl}
          activeTheme={resolvedTheme === 'dark' ? 'dark' : 'light'}
          onSuccess={() => {
            toast.success(t('productDetail.purchaseSuccess'));
            setIsCheckoutOpen(false);
            setSessionId(null);
            setSelectedProductForCheckout(null);
          }}
        />
      )}

      {isAuthOpen && (
        <AuthModal
          isOpen={isAuthOpen}
          onClose={() => setIsAuthOpen(false)}
          onSuccess={handleAuthSuccess}
        />
      )}

      {/* Powered by Solifyn & Language Switcher */}
      <div className="fixed bottom-10 right-10 z-40 flex items-center gap-2">
        <LanguageMenu currentLocale={locale as string} />
        <Link
          href="https://solifyn.com"
          target="_blank"
          rel="noopener noreferrer"
          className="px-3 py-2 bg-gray-200/70 dark:bg-zinc-800/70 rounded-lg text-xs text-zinc-800 dark:text-zinc-200 transition-all flex items-center gap-1.5 cursor-pointer"
        >
          <span className="block dark:hidden" style={{ width: 18, height: 18, flexShrink: 0 }}>
            <img src="https://solifyn.com/logo-light.svg" alt="Solifyn Logo" width={18} height={18} style={{ width: 18, height: 18, display: 'block' }} />
          </span>
          <span className="hidden dark:block" style={{ width: 18, height: 18, flexShrink: 0 }}>
            <img src="https://solifyn.com/logo-dark.svg" alt="Solifyn Logo" width={18} height={18} style={{ width: 18, height: 18, display: 'block' }} />
          </span>
          <span>Powered by Solifyn</span>
        </Link>
      </div>
    </div>
  );
}
