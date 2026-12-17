"use client";

import { useState, useRef } from "react";
import {
    Check, RefreshCw, Save, Globe, Layout, Package, Info
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslations } from "next-intl";
import { MerchantSettings, StoreProduct } from "@/features/manage-store/types";
import { apiFetch, getActiveSession } from "@/lib/api";
import { toast } from "sonner";

// Sub-components
import { BrandingSection } from "./StoreSettingsForm/BrandingSection";
import { SEOSection } from "./StoreSettingsForm/SEOSection";
import { AssetsSection } from "./StoreSettingsForm/AssetsSection";
import { ProductVisibilitySection } from "./StoreSettingsForm/ProductVisibilitySection";
import { TrackingSection } from "./StoreSettingsForm/TrackingSection";

interface StoreSettingsFormProps {
    initialSettings: MerchantSettings;
    initialProducts: StoreProduct[];
}

export function StoreSettingsForm({ initialSettings, initialProducts }: StoreSettingsFormProps) {
    const t = useTranslations('StorefrontSettings');

    const [settings, setSettings] = useState({
        storeName: initialSettings.storeName || "",
        subdomain: initialSettings.subdomain || "",
        pageTitle: initialSettings.pageTitle || "",
        seoDescription: initialSettings.seoDescription || "",
        seoImage: initialSettings.seoImage || "",
        faviconUrl: initialSettings.faviconUrl || "",
        googleAnalyticsId: initialSettings.googleAnalyticsId || "",
        googleTagManagerId: initialSettings.googleTagManagerId || "",
        metaPixelId: initialSettings.metaPixelId || "",
        defaultCurrency: initialSettings.defaultCurrency || "USD",
        logoUrl: initialSettings.avatarUrl || initialSettings.logoUrl || "",
    });

    const [products, setProducts] = useState(initialProducts);
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [uploadingField, setUploadingField] = useState<string | null>(null);

    const faviconInputRef = useRef<HTMLInputElement>(null);
    const bannerInputRef = useRef<HTMLInputElement>(null);
    const logoInputRef = useRef<HTMLInputElement>(null);

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: "faviconUrl" | "seoImage" | "logoUrl") => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploadingField(field);
        const formData = new FormData();
        formData.append("file", file);

        try {
            const { apiUrl, token } = getActiveSession();

            const res = await fetch(`${apiUrl}/upload`, {
                method: "POST",
                headers: token ? { "Authorization": `Bearer ${token}` } : {},
                body: formData
            });

            if (!res.ok) throw new Error("Upload failed");
            const data = await res.json();
            const relativeUrl = data.url.startsWith("/") ? data.url : `/${data.url}`;
            const finalUrl = data.url.startsWith("http") ? data.url : `${apiUrl}${relativeUrl}`;

            setSettings(prev => ({ ...prev, [field]: finalUrl }));
        } catch (error) {
            console.error("Upload error:", error);
        } finally {
            setUploadingField(null);
        }
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            await apiFetch("/user/settings", {
                method: "PATCH",
                body: JSON.stringify(settings),
            });
            setSaved(true);
            setTimeout(() => setSaved(false), 2000);
        } catch (e: any) {
            toast.error(e.message || "Error saving settings.");
        } finally {
            setSaving(false);
        }
    };

    const handleToggleProduct = async (id: string) => {
        const product = products.find(p => p.id === id);
        if (!product) return;

        const nextListed = product.isListed === false ? true : false;
        setProducts(prev => prev.map(p => p.id === id ? { ...p, isListed: nextListed } : p));

        try {
            await apiFetch(`/products/${id}`, {
                method: "PATCH",
                body: JSON.stringify({ isListed: nextListed }),
            });
        } catch (e) {
            console.error(e);
            setProducts(prev => prev.map(p => p.id === id ? { ...p, isListed: !nextListed } : p));
        }
    };

    return (
        <div className="max-w-8xl mx-auto space-y-8 pb-20 pt-6 ">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                    <h1 className="text-xl  text-zinc-900 dark:text-zinc-200 tracking-tighter">
                        {t('title')}
                    </h1>
                    <p className="text-zinc-600 dark:text-zinc-300 ">
                        {t('subtitle')}
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <AnimatePresence>
                        {saved && (
                            <motion.span
                                initial={{ opacity: 0, x: 10 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0 }}
                                className="text-emerald-500 flex items-center gap-1"
                            >
                                <Check className="w-4 h-4" /> {t('saved')}
                            </motion.span>
                        )}
                    </AnimatePresence>
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className="px-6 py-2 dark:bg-zinc-50 dark:hover:bg-zinc-200 dark:text-black bg-black text-zinc-200 rounded-lg  shadow-xl shadow-zinc-500/20 active:scale-95 transition-all disabled:opacity-50 cursor-pointer flex items-center gap-2"
                    >
                        {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        {saving ? t('saving') : t('saveChanges')}
                    </button>
                </div>
            </div>

            <div className="w-full space-y-8">
                {/* Unified Branding & SEO Section */}
                <div className=" border border-zinc-200 dark:border-white/10 rounded-2xl overflow-hidden ">
                    <div className="px-6 py-5 border-b border-zinc-200 dark:border-white/10 flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-zinc-900 dark:bg-zinc-200 flex items-center justify-center text-zinc-200 dark:text-black">
                            <Globe className="w-4 h-4" />
                        </div>
                        <div>
                            <h2 className=" text-zinc-900 dark:text-zinc-200">{t('sections.identity')}</h2>
                            <p className="text-zinc-600 dark:text-zinc-400 ">{t('sections.identitySubtitle')}</p>
                        </div>
                    </div>

                    <div className="p-6 lg:p-8 space-y-12">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-start">
                            <BrandingSection
                                t={t}
                                settings={settings}
                                setSettings={setSettings}
                                logoInputRef={logoInputRef}
                                uploadingField={uploadingField}
                                handleUpload={handleUpload}
                            />

                            <SEOSection
                                t={t}
                                settings={settings}
                                setSettings={setSettings}
                            />
                        </div>

                        <div className="pt-10 border-t border-zinc-100 dark:border-zinc-800">
                            <AssetsSection
                                t={t}
                                settings={settings}
                                faviconInputRef={faviconInputRef}
                                bannerInputRef={bannerInputRef}
                                uploadingField={uploadingField}
                                handleUpload={handleUpload}
                            />
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-1 gap-8">
                    <ProductVisibilitySection
                        t={t}
                        products={products}
                        handleToggleProduct={handleToggleProduct}
                    />

                    <TrackingSection
                        t={t}
                        settings={settings}
                        setSettings={setSettings}
                    />
                </div>
            </div>
        </div>
    );
}
