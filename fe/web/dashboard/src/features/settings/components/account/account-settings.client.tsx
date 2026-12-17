"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";
import { fetchMe } from "../../services/settings";
import { AccountSettingsInitialData } from "../../types";
import { Check, RefreshCw, Save } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslations } from "next-intl";
import { useUser } from "@/context/UserContext";
import SettingsTabs from "../shared/settings-tabs.client";
import ProfileForm from "./ProfileForm.client";
import SecurityForm from "./SecurityForm.client";
import SessionInfo from "./SessionInfo.client";

interface AccountSettingsClientProps {
    locale: string;
    initialData: AccountSettingsInitialData;
}

export default function AccountSettingsClient({ initialData }: AccountSettingsClientProps) {
    const t = useTranslations("AccountSettings");
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const { updateUser } = useUser();

    // Query for user profile - Hydrated by server
    const { data: queryUser } = useQuery({
        queryKey: ["me"],
        queryFn: fetchMe,
        initialData: initialData.user,
        staleTime: 60_000,
    });

    // Profile settings state
    const [settings, setSettings] = useState({
        firstName: queryUser?.firstName || "",
        lastName: queryUser?.lastName || "",
        email: queryUser?.email || "",
        avatarUrl: queryUser?.avatarUrl || "",
        lastLoginAt: queryUser?.lastLoginAt || (null as string | null),
        lastLoginIp: queryUser?.lastLoginIp || "",
        lastLoginLocation: queryUser?.lastLoginLocation || "",
        currentLoginAt: queryUser?.currentLoginAt || (null as string | null),
        currentLoginIp: queryUser?.currentLoginIp || "",
        currentLoginLocation: queryUser?.currentLoginLocation || "",
    });

    // Synchronize local states with query updates
    useEffect(() => {
        if (queryUser) {
            setSettings({
                firstName: queryUser.firstName || "",
                lastName: queryUser.lastName || "",
                email: queryUser.email || "",
                avatarUrl: queryUser.avatarUrl || "",
                lastLoginAt: queryUser.lastLoginAt || null,
                lastLoginIp: queryUser.lastLoginIp || "",
                lastLoginLocation: queryUser.lastLoginLocation || "",
                currentLoginAt: queryUser.currentLoginAt || null,
                currentLoginIp: queryUser.currentLoginIp || "",
                currentLoginLocation: queryUser.currentLoginLocation || "",
            });
        }
    }, [queryUser]);

    const handleUpdateField = (
        field: "firstName" | "lastName" | "avatarUrl",
        value: string
    ) => {
        setSettings((prev) => ({ ...prev, [field]: value }));
    };

    const handleSaveProfile = async () => {
        setSaving(true);
        try {
            await apiFetch("/user/settings", {
                method: "PATCH",
                body: JSON.stringify({
                    firstName: settings.firstName,
                    lastName: settings.lastName,
                    email: settings.email,
                    avatarUrl: settings.avatarUrl,
                }),
            });

            updateUser({
                firstName: settings.firstName,
                lastName: settings.lastName,
                email: settings.email,
                avatarUrl: settings.avatarUrl,
            });

            setSaved(true);
            setTimeout(() => setSaved(false), 2000);
        } catch (e: unknown) {
            console.error("Save profile error:", e);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="max-w-8xl mx-auto space-y-8 pb-20 pt-6 ">
            {/* Header */}
            <div className="flex flex-col gap-6">
                <SettingsTabs />

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                        <h1 className="text-xl text-zinc-900 dark:text-zinc-200 tracking-tighter">
                            {t("title")}
                        </h1>
                        <p className="text-zinc-600 dark:text-zinc-300 ">{t("subtitle")}</p>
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
                                    <Check className="w-4 h-4" /> {t("saved")}
                                </motion.span>
                            )}
                        </AnimatePresence>
                        <button
                            onClick={handleSaveProfile}
                            disabled={saving}
                            className="px-3 py-2  dark:bg-zinc-50 dark:hover:bg-zinc-200 dark:text-black bg-black text-zinc-200 rounded-lg  
                       shadow-xl shadow-zinc-500/20 active:scale-95 transition-all disabled:opacity-50 cursor-pointer flex items-center gap-2"
                        >
                            {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                            {saving ? t("saving") : t("saveChanges")}
                        </button>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 text-zinc-900 dark:text-zinc-200">
                {/* Left Side: Forms */}
                <div className="lg:col-span-2 space-y-8">
                    <ProfileForm
                        firstName={settings.firstName}
                        lastName={settings.lastName}
                        avatarUrl={settings.avatarUrl}
                        onUpdateField={handleUpdateField}
                    />

                    <SecurityForm />
                </div>

                {/* Right Side: Session Info */}
                <div className="space-y-8">
                    <SessionInfo
                        currentLoginAt={settings.currentLoginAt}
                        currentLoginIp={settings.currentLoginIp}
                        currentLoginLocation={settings.currentLoginLocation}
                        lastLoginAt={settings.lastLoginAt}
                        lastLoginIp={settings.lastLoginIp}
                        lastLoginLocation={settings.lastLoginLocation}
                    />
                </div>
            </div>
        </div>
    );
}
