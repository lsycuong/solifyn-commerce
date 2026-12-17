"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { fetchMe, fetchSupportedCurrencies, fetchBrands } from "../../services/settings";
import { BusinessSettingsInitialData, Brand, CurrencyOption } from "../../types";
import { useTranslations } from "next-intl";
import SettingsTabs from "../shared/settings-tabs.client";
import { useUser } from "@/context/UserContext";
import BusinessInfo from "./BusinessInfo.client";
import BrandList from "./BrandList.client";

interface BusinessSettingsClientProps {
    locale: string;
    initialData: BusinessSettingsInitialData;
}

export default function BusinessSettingsClient({ initialData }: BusinessSettingsClientProps) {
    const t = useTranslations("BusinessSettings");
    const queryClient = useQueryClient();
    const { user, refreshUser } = useUser();

    const [currencySaving, setCurrencySaving] = useState(false);
    const [currencySaved, setCurrencySaved] = useState(false);

    // Query for user profile - Hydrated by server
    const { data: queryUser } = useQuery({
        queryKey: ["me"],
        queryFn: fetchMe,
        initialData: initialData.user,
        staleTime: 60_000,
    });

    // Query for currencies list - Hydrated by server
    const { data: queryCurrencies } = useQuery({
        queryKey: ["currencies"],
        queryFn: fetchSupportedCurrencies,
        initialData: initialData.currencies,
        staleTime: 5 * 60_000,
    });

    // Query for brands list - Hydrated by server
    const { data: queryBrands } = useQuery({
        queryKey: ["brands"],
        queryFn: fetchBrands,
        initialData: initialData.brands,
        staleTime: 60_000,
    });

    const [brands, setBrands] = useState<Brand[]>([]);
    const [currencies, setCurrencies] = useState<CurrencyOption[]>([]);
    const [settings, setSettings] = useState({
        defaultCurrency: queryUser?.defaultCurrency || "USD",
        whopId: queryUser?.whopId || "",
        supportEmail: queryUser?.supportEmail || "",
    });

    // Synchronize query updates to local states
    useEffect(() => {
        if (queryUser) {
            setSettings({
                defaultCurrency: queryUser.defaultCurrency || "USD",
                whopId: queryUser.whopId || "",
                supportEmail: queryUser.supportEmail || "",
            });
        }
    }, [queryUser]);

    useEffect(() => {
        if (queryCurrencies) {
            setCurrencies(queryCurrencies);
        }
    }, [queryCurrencies]);

    useEffect(() => {
        if (queryBrands) {
            const sortedBrands = [...queryBrands].sort(
                (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
            );
            setBrands(sortedBrands);
        }
    }, [queryBrands]);

    const handleCurrencyChange = async (val: string) => {
        setSettings((prev) => ({ ...prev, defaultCurrency: val }));
        setCurrencySaving(true);
        setCurrencySaved(false);
        try {
            await apiFetch("/user/settings", {
                method: "PATCH",
                body: JSON.stringify({
                    defaultCurrency: val,
                }),
            });
            setCurrencySaved(true);
            await refreshUser(true);
            // Invalidate me query cache
            queryClient.invalidateQueries({ queryKey: ["me"] });
            setTimeout(() => setCurrencySaved(false), 2000);
        } catch (e: unknown) {
            console.error(e);
            const msg = e instanceof Error ? e.message : t("messages.currencyError");
            toast.error(msg);
        } finally {
            setCurrencySaving(false);
        }
    };

    const handleBrandSaved = async () => {
        await refreshUser(true);
        queryClient.invalidateQueries({ queryKey: ["me"] });
        queryClient.invalidateQueries({ queryKey: ["brands"] });
    };

    const primaryBrand = brands.find((b) => b.isPrimary);
    const displayStoreName = primaryBrand?.name || "Solifyn Solutions";
    const displaySupportEmail = primaryBrand?.supportEmail || settings.supportEmail || user?.email;

    return (
        <div className="max-w-8xl mx-auto space-y-8 pb-20 pt-6 ">
            {/* Tabs should always be visible */}
            <SettingsTabs />

            {/* Header and Sync Actions */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                    <h1 className="text-xl tracking-tight">{t("title")}</h1>
                    <p className="text-zinc-600 dark:text-zinc-300 ">{t("subtitle")}</p>
                </div>
            </div>

            <div className="space-y-6">
                <BusinessInfo
                    whopId={settings.whopId}
                    supportEmail={settings.supportEmail}
                    defaultCurrency={settings.defaultCurrency}
                    currencies={currencies}
                    onCurrencyChange={handleCurrencyChange}
                    currencySaving={currencySaving}
                    currencySaved={currencySaved}
                    userEmail={user?.email}
                    primaryBrandName={displayStoreName}
                />

                <BrandList brands={brands} onBrandSaved={handleBrandSaved} />
            </div>
        </div>
    );
}
