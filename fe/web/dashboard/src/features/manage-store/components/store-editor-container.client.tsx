"use client";

import { useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTheme } from "next-themes";
import { useTranslations } from "next-intl";
import { useParams } from "next/navigation";
import { Sparkles, RefreshCw, Check, ExternalLink, Send } from "lucide-react";
import { apiFetch } from "@/lib/api";

import {
    StoreThemeData,
    CommunityPost,
    MerchantSettings,
    StoreProduct,
    SocialLink,
    StoreConfig
} from "@/features/manage-store/types";

import { fetchStoreTheme, fetchCommunityPosts, fetchMerchantSettings, fetchProducts } from "@/features/manage-store/services/store-service";
import { BannerSection } from "@/features/manage-store/components/preview/banner-section.client";
import { MerchantInfo } from "@/features/manage-store/components/preview/merchant-info.client";
import { ProductGrid } from "@/features/manage-store/components/store/product-grid.client";
import { CommunityFeed } from "@/features/manage-store/components/feed/community-feed.client";
import { SocialModal } from "@/features/manage-store/components/shared/social-modal.client";

interface StorefrontEditorContainerProps {
    initialData: {
        theme: StoreThemeData;
        posts: CommunityPost[];
        settings: MerchantSettings;
        products: StoreProduct[];
    };
}

export function StorefrontEditorContainer({ initialData }: StorefrontEditorContainerProps) {
    const t = useTranslations('StorefrontEditor');
    const queryClient = useQueryClient();
    const { theme, setTheme } = useTheme();
    const [mounted, setMounted] = useState(false);
    const { locale } = useParams();
    useEffect(() => setMounted(true), []);

    const isLive = typeof window !== "undefined" ? (localStorage.getItem("solifyn_is_live") !== "false" && !document.cookie.includes("solifyn_is_live=false")) : true;
    const rawStoreUrl = isLive
        ? process.env.NEXT_PUBLIC_STORE_URL
        : (process.env.NEXT_PUBLIC_TEST_STORE_URL || process.env.NEXT_PUBLIC_STORE_URL);
    const storeBaseUrl = (rawStoreUrl || "http://localhost:3002").replace(/\/$/, "");
    const displayDomain = storeBaseUrl.replace(/^https?:\/\//, "") + '/' + (initialData.settings?.subdomain || "store");

    // TanStack Query
    const { data: themeData } = useQuery({
        queryKey: ['store-theme'],
        queryFn: fetchStoreTheme,
        initialData: initialData.theme,
    });

    const { data: posts } = useQuery({
        queryKey: ['community-posts'],
        queryFn: fetchCommunityPosts,
        initialData: initialData.posts,
    });

    const { data: settings } = useQuery({
        queryKey: ['merchant-settings'],
        queryFn: fetchMerchantSettings,
        initialData: initialData.settings,
    });

    const { data: products } = useQuery({
        queryKey: ['products'],
        queryFn: fetchProducts,
        initialData: initialData.products,
    });

    // Local states for UI management
    const [config, setConfig] = useState<StoreConfig | undefined>(themeData.storePage?.config || themeData.config);
    const [avatarUrl, setAvatarUrl] = useState<string | null>(themeData.storePage?.avatarUrl || themeData.avatarUrl || null);
    const [bannerUrl, setBannerUrl] = useState<string | null>(themeData.storePage?.bannerUrl || themeData.bannerUrl || null);
    const [socialLinks, setSocialLinks] = useState<SocialLink[]>(settings?.socialLinks || []);

    const [activeStoreTab, setActiveStoreTab] = useState<'store' | 'community'>('community');
    const [isSocialModalOpen, setIsSocialModalOpen] = useState(false);

    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [uploadingField, setUploadingField] = useState<string | null>(null);

    // Autosave logic
    useEffect(() => {
        if (!config) return;
        const timer = setTimeout(() => {
            handleSaveProfile();
        }, 1500);
        return () => clearTimeout(timer);
    }, [config, avatarUrl, bannerUrl]);

    const handleFileUpload = async (file: File): Promise<string> => {
        const formData = new FormData();
        formData.append("file", file);

        const apiUrl = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/$/, "");
        const isLive = typeof window !== "undefined" ? localStorage.getItem("solifyn_is_live") !== "false" : true;
        const token = typeof window !== "undefined" ? localStorage.getItem(isLive ? "solifyn_token_live" : "solifyn_token_test") : null;

        const res = await fetch(`${apiUrl}/upload`, {
            method: "POST",
            headers: { "Authorization": `Bearer ${token}` },
            body: formData
        });

        if (!res.ok) throw new Error("Upload failed");
        const data = await res.json();
        const relativeUrl = data.url.startsWith("/") ? data.url : `/${data.url}`;
        return data.url.startsWith("http") ? data.url : `${apiUrl}${relativeUrl}`;
    };

    const handleSaveProfile = async () => {
        setSaving(true);
        try {
            await apiFetch("/user/theme", {
                method: "PATCH",
                body: {
                    config,
                    avatarUrl,
                    bannerUrl
                },
            });
            setSaved(true);
            setTimeout(() => setSaved(false), 2000);
        } catch (e) {
            console.error(e);
        } finally {
            setSaving(false);
        }
    };

    const onCreatePost = async (post: { title: string, content: string, imageUrl?: string }) => {
        setSaving(true);
        try {
            await apiFetch("/community/posts", {
                method: "POST",
                body: post,
            });
            queryClient.invalidateQueries({ queryKey: ['community-posts'] });
        } catch (e) {
            console.error(e);
        } finally {
            setSaving(false);
        }
    };

    const onDeletePost = async (id: string) => {
        try {
            await apiFetch(`/community/posts/${id}`, { method: "DELETE" });
            queryClient.invalidateQueries({ queryKey: ['community-posts'] });
        } catch (e) { console.error(e); }
    };

    const onEditPost = async (id: string, updatedData: { title: string, content: string, imageUrl?: string }) => {
        try {
            await apiFetch(`/community/posts/${id}`, {
                method: "PATCH",
                body: updatedData,
            });
            queryClient.invalidateQueries({ queryKey: ['community-posts'] });
        } catch (e) {
            console.error(e);
        }
    };

    const onSocialSave = async (links: SocialLink[]) => {
        setSocialLinks(links);
        await apiFetch("/user/settings", {
            method: "PATCH",
            body: { socialLinks: links }
        });
    };

    const handleThemeToggle = () => {
        const isToDark = theme === "light";
        const newTheme = isToDark ? "dark" : "light";
        // @ts-ignore
        if (!document.startViewTransition) { setTheme(newTheme); return; }
        const transitionClass = isToDark ? 'theme-transition-to-dark' : 'theme-transition-to-light';
        document.documentElement.classList.add(transitionClass);
        // @ts-ignore
        const transition = document.startViewTransition(() => setTheme(newTheme));
        transition.finished.finally(() => document.documentElement.classList.remove(transitionClass));
    };

    const merchantInfo = {
        name: config?.content?.nav?.storeName || themeData.storePage?.storeName || settings?.storeName || "Official Store",
        bio: config?.content?.hero?.subtitle || "Welcome to my store.",
        avatar: avatarUrl || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80",
        banner: bannerUrl || "https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?w=1200&auto=format&fit=crop&0"
    };

    return (
        <div className="flex flex-col -mx-2.5 sm:-mx-8 text-zinc-900 dark:text-zinc-50 antialiased bg-white dark:bg-[#0d0d0d]" style={{ height: "calc(100vh - 72px)" }}>

            {/* Editor Control Bar */}
            <div className="h-14 shrink-0 flex items-center justify-between px-3 sm:px-6 border-b border-zinc-200 dark:border-zinc-800 z-10 bg-white dark:bg-[#0d0d0d] gap-2 sm:gap-4">
                <div className="flex items-center gap-2 sm:gap-4 min-w-0">
                    <div className="hidden sm:flex w-9 h-9 rounded-md text-zinc-200 dark:text-zinc-950 items-center justify-center overflow-hidden shrink-0">
                        {settings?.faviconUrl ? (
                            <img src={settings.faviconUrl} alt="Favicon" className="w-full h-full object-contain" />
                        ) : (
                            <Sparkles className="w-4 h-4" />
                        )}
                    </div>
                    <div className="min-w-0">
                        <h1 className="text-sm sm:text-base font-semibold text-zinc-900 dark:text-zinc-200 truncate">{t('title')}</h1>
                        <span className="hidden sm:block text-xs text-zinc-600 dark:text-zinc-400 truncate">{displayDomain}</span>
                    </div>
                </div>

                <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
                    {saving && <div className="flex items-center gap-1.5 px-2 py-1 sm:px-3 sm:py-1 rounded-full bg-white/5 border border-zinc-200/20 dark:border-white/10 shrink-0">
                        <RefreshCw className="w-3 h-3 text-zinc-600 dark:text-zinc-400 animate-spin" />
                        <span className="text-[9px] text-zinc-600 dark:text-zinc-400 hidden sm:inline">{t('saving')}</span>
                    </div>}
                    {saved && <div className="flex items-center gap-1.5 px-2 py-1 sm:px-3 sm:py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 shrink-0">
                        <Check className="w-3 h-3 text-emerald-500" />
                        <span className="text-[9px] text-emerald-500 hidden sm:inline">{t('saved')}</span>
                    </div>}

                    <button onClick={() => {
                        const localePrefix = locale === "en" ? "" : `/${locale}`;
                        window.open(`${storeBaseUrl}${localePrefix}/${settings?.subdomain || "store"}`, "_blank");
                    }}
                        className="group flex items-center gap-1.5 px-2.5 py-1.5 sm:px-4 sm:py-1.5 rounded-md bg-zinc-100 dark:bg-zinc-200 text-zinc-900 dark:text-zinc-950 hover:bg-zinc-200 transition-all duration-300 active:scale-95 cursor-pointer text-xs font-semibold shrink-0"
                    >
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                        <span className="hidden sm:inline">{t('openStore')}</span>
                    </button>

                    <button
                        disabled={saving}
                        onClick={handleSaveProfile}
                        className="group flex items-center gap-1.5 px-2.5 py-1.5 sm:px-4 sm:py-1.5 rounded-md bg-zinc-900 dark:bg-zinc-200 text-zinc-200 dark:text-zinc-950 hover:bg-zinc-800 dark:hover:bg-zinc-100 transition-all duration-300 active:scale-95 cursor-pointer text-xs font-semibold shrink-0"
                    >
                        <Send className="w-3.5 h-3.5 shrink-0" />
                        <span className="hidden sm:inline">{t('publish')}</span>
                    </button>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar">
                <BannerSection
                    bannerUrl={merchantInfo.banner}
                    uploading={uploadingField === 'banner'}
                    onUpload={async (file) => {
                        setUploadingField('banner');
                        const url = await handleFileUpload(file);
                        setBannerUrl(url);
                        setUploadingField(null);
                    }}
                />

                <div className="max-w-5xl mx-auto px-4 sm:px-12 lg:px-8 -mt-16 relative z-10 w-full">
                    <MerchantInfo
                        name={merchantInfo.name}
                        bio={merchantInfo.bio}
                        avatarUrl={merchantInfo.avatar}
                        socialLinks={socialLinks}
                        theme={theme}
                        mounted={mounted}
                        uploading={uploadingField === 'avatar'}
                        onAvatarUpload={async (file) => {
                            setUploadingField('avatar');
                            const url = await handleFileUpload(file);
                            setAvatarUrl(url);
                            setUploadingField(null);
                        }}
                        onThemeToggle={handleThemeToggle}
                        onNameChange={(val) => setConfig({ ...config!, content: { ...config?.content, nav: { ...config?.content?.nav, storeName: val } } })}
                        onBioChange={(val) => setConfig({ ...config!, content: { ...config?.content, hero: { ...config?.content?.hero, subtitle: val } } })}
                        onAddSocials={() => setIsSocialModalOpen(true)}
                    />

                    {/* Navigation Tabs */}
                    <div className="flex items-center justify-between mt-6">
                        <div className="flex gap-6">
                            {[
                                { id: 'community', label: `Feed (${posts?.length || 0})` },
                                { id: 'store', label: `Store (${products?.length || 0})` }
                            ].map(tab => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveStoreTab(tab.id as any)}
                                    className={`pb-4 border-b transition-all duration-200 ${activeStoreTab === tab.id
                                        ? 'border-zinc-900 dark:border-white text-zinc-900 dark:text-zinc-200'
                                        : 'border-transparent text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-300'
                                        }`}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="py-8">
                        {activeStoreTab === 'store' ? (
                            <ProductGrid products={products || []} />
                        ) : (
                            <CommunityFeed
                                posts={posts || []}
                                latestProducts={(products || []).slice(0, 3)}
                                merchantInfo={{
                                    name: merchantInfo.name,
                                    avatar: merchantInfo.avatar
                                }}
                                onDeletePost={onDeletePost}
                                onCreatePost={onCreatePost}
                                onEditPost={onEditPost}
                                onUploadPostImage={handleFileUpload}
                                onSwitchToStore={() => setActiveStoreTab('store')}
                            />
                        )}
                    </div>
                </div>
            </div>

            <SocialModal
                isOpen={isSocialModalOpen}
                onClose={() => setIsSocialModalOpen(false)}
                socialLinks={socialLinks}
                onSave={onSocialSave}
            />

            <style jsx global>{`
                .custom-scrollbar::-webkit-scrollbar { width: 4px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: #27272a; border-radius: 10px; }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #3f3f46; }
            `}</style>
        </div>
    );
}
