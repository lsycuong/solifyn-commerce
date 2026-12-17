import React, { useState, useEffect } from 'react';
import * as LucideIcons from 'lucide-react';
import { Loader2 } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { toast } from 'sonner';
import { AuthModal } from '@/components/AuthModal';
import { getCurrencySymbol } from '@/lib/currencies';
import { useTranslations } from 'next-intl';
import { useParams } from 'next/navigation';

interface StorefrontAffiliateProps {
  merchant: any;
}

export function StorefrontAffiliate({ merchant }: StorefrontAffiliateProps) {
  const t = useTranslations('Storefront.affiliate');
  const { locale } = useParams();
  const [loading, setLoading] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [token, setToken] = useState<string | null>(null);

  const business = merchant.storePage?.business;
  const affiliatePrograms = business?.affiliatePrograms || [];
  const businessId = merchant.storePage?.businessId;

  useEffect(() => {
    setToken(localStorage.getItem("customer_token"));
  }, []);

  const handleJoin = async () => {
    let activeToken = token;
    if (!activeToken) {
      setIsAuthOpen(true);
      return;
    }

    setLoading(true);
    try {
      const profile = await apiFetch("/auth/me", {
        headers: { Authorization: `Bearer ${activeToken}` }
      });

      const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3002';

      if (!profile.businesses || profile.businesses.length === 0) {
        toast.info("A business account is required to join affiliate programs. Redirecting to Onboarding...");
        setTimeout(() => {
          window.open(`${appUrl}/${locale || 'en'}/onboarding`, "_blank");
        }, 1500);
      } else {
        const storeSearch = merchant.subdomain || merchant.storePage?.subdomain || merchant.storeName || merchant.title || merchant.name || '';
        const searchUrl = `${appUrl}/${locale || 'en'}/affiliate/marketplace${storeSearch ? `?search=${encodeURIComponent(storeSearch)}` : ''}`;
        window.open(searchUrl, "_blank");
      }
    } catch (e: any) {
      toast.error(e.message || "Failed to open affiliate marketplace.");
    } finally {
      setLoading(false);
    }
  };

  const getLetterAvatarConfig = (name: string) => {
    const char = name ? name.trim().charAt(0).toUpperCase() : '?';
    const charCode = char.charCodeAt(0);
    const palettes = [
      { bg: 'from-zinc-100 to-zinc-200 dark:from-zinc-800 dark:to-zinc-900 text-zinc-800 dark:text-zinc-200' },
      { bg: 'from-stone-100 to-stone-200 dark:from-stone-800 dark:to-stone-900 text-stone-800 dark:text-stone-200' },
      { bg: 'from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 text-slate-800 dark:text-slate-200' },
    ];
    const index = charCode % palettes.length;
    return { char, bgClass: palettes[index].bg };
  };

  if (affiliatePrograms.length === 0) {
    return (
      <div className="max-w-md mx-auto py-16 text-center border border-zinc-200 dark:border-zinc-800 rounded-2xl bg-zinc-500/5 dark:bg-zinc-900/10">
        <LucideIcons.Globe className="w-12 h-12 text-zinc-400 mx-auto mb-3" />
        <h3 className="text-sm  text-zinc-800 dark:text-zinc-200">{t('noProgramTitle')}</h3>
        <p className=" text-zinc-500 max-w-xs mx-auto mt-1">{t('noProgramDesc')}</p>
      </div>
    );
  }

  const defaultProgram = affiliatePrograms.find((p: any) => p.productId === null && p.collectionId === null);
  const overrides = affiliatePrograms.filter((p: any) => p.productId !== null || p.collectionId !== null);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 space-y-4">
        <div className="space-y-1.5">
          <h3 className="text-base  text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <LucideIcons.Sparkles className="w-4 h-4 text-indigo-500" />
            {t('title')}
          </h3>
          <p className=" text-zinc-500 dark:text-zinc-400 leading-relaxed">
            {t('description')}
          </p>
        </div>

        {defaultProgram && (
          <div className="flex items-center justify-between p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950">
            <div className="text-left">
              <span className="  text-zinc-400 block">{t('storewideCommission')}</span>
              <span className="text-xl  text-emerald-600 dark:text-emerald-400 mt-0.5 block">
                {Number(defaultProgram.commissionRate)}%
              </span>
            </div>
            <div className="text-right">
              <span className="  text-zinc-400 block">{t('payoutType')}</span>
              <span className="  text-zinc-800 dark:text-zinc-300 mt-1 block">
                {defaultProgram.calculationMode === "BEFORE_FEES" ? t('grossSale') : t('netSale')}
              </span>
            </div>
          </div>
        )}

        <button
          onClick={handleJoin}
          disabled={loading}
          className="w-full py-2.5 bg-zinc-950 dark:bg-zinc-200 hover:bg-zinc-850 dark:hover:bg-zinc-100 text-zinc-200 dark:text-zinc-950  rounded-lg transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2  cursor-pointer"
        >
          {loading ? <Loader2 className="w-4.5 h-4.5 animate-spin" /> : t('joinBtn')}
        </button>
      </div>

      {overrides.length > 0 && (
        <div className="space-y-3">
          <h4 className="  text-zinc-400 text-left">{t('specialRates')}</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {overrides.map((prog: any) => {
              const name = prog.product?.name || prog.collection?.name || "Product Bundle";
              const price = prog.product?.price;
              const image = prog.product?.imageUrl || prog.collection?.imageUrl;
              const avatarConfig = getLetterAvatarConfig(name);

              return (
                <div key={prog.id} className="p-4 border border-zinc-200 dark:border-zinc-900 rounded-xl bg-white dark:bg-zinc-950/20 flex gap-3 items-center">
                  <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0">
                    {image ? (
                      <img src={image} className="w-full h-full object-cover" />
                    ) : (
                      <div className={`w-full h-full flex items-center justify-center bg-gradient-to-br ${avatarConfig.bgClass} text-lg  select-none`}>
                        {avatarConfig.char}
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1 text-left">
                    <h5 className="text-zinc-900 dark:text-zinc-200">{name}</h5>
                    {price && (
                      <p className="text-zinc-600 dark:text-zinc-300 mt-0.5">
                        {t('price')}: {getCurrencySymbol(prog.product?.currency || 'USD')}{Number(price).toFixed(2)}
                      </p>
                    )}
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-zinc-500 dark:text-zinc-400 block">{t('commission')}</span>
                    <span className="text-sm  text-zinc-600 dark:text-zinc-300">
                      {Number(prog.commissionRate)}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onSuccess={(tkn) => {
          setToken(tkn);
          toast.success(t('authSuccessJoin'));
        }}
      />
    </div>
  );
}

