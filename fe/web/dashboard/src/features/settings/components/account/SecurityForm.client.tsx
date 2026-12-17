"use client";

import { useState } from "react";
import { Eye, EyeOff, RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";
import { apiFetch } from "@/lib/api";

export default function SecurityForm() {
    const t = useTranslations("AccountSettings");
    const [passwordData, setPasswordData] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
    });
    const [showCurrentPass, setShowCurrentPass] = useState(false);
    const [showNewPass, setShowNewPass] = useState(false);
    const [passwordSaving, setPasswordSaving] = useState(false);
    const [passwordMessage, setPasswordMessage] = useState({ type: "", text: "" });

    const handleChangePassword = async (e: React.FormEvent) => {
        e.preventDefault();
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            setPasswordMessage({ type: "error", text: t("security.passwordMismatch") });
            return;
        }

        setPasswordSaving(true);
        setPasswordMessage({ type: "", text: "" });

        try {
            await apiFetch("/auth/change-password", {
                method: "POST",
                body: JSON.stringify({
                    currentPassword: passwordData.currentPassword,
                    newPassword: passwordData.newPassword,
                }),
            });

            setPasswordMessage({ type: "success", text: t("security.passwordChanged") });
            setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
        } catch (e: unknown) {
            const errorMessage = e instanceof Error ? e.message : "Failed to change password";
            setPasswordMessage({ type: "error", text: errorMessage });
        } finally {
            setPasswordSaving(false);
        }
    };

    return (
        <section className="border border-zinc-300 dark:border-white/10 rounded-xl overflow-hidden">
            <div className="px-5 py-3 border-b border-zinc-300 dark:border-white/10 flex items-center gap-3">
                <h2 className="">{t("sections.security")}</h2>
            </div>
            <form onSubmit={handleChangePassword} className="p-5 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="md:col-span-2 space-y-1.5">
                        <label className="text-zinc-600 dark:text-zinc-300">{t("fields.currentPassword")}</label>
                        <div className="relative">
                            <input
                                type={showCurrentPass ? "text" : "password"}
                                value={passwordData.currentPassword}
                                onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                                placeholder={t("placeholders.currentPassword")}
                                className="w-full mt-2 px-3 py-2 border border-zinc-300 dark:border-white/[0.08] rounded-lg focus:outline-none focus:ring-2 focus:ring-zinc-500/20"
                            />
                            <button
                                type="button"
                                onClick={() => setShowCurrentPass(!showCurrentPass)}
                                className="absolute right-3 top-4/7 -translate-y-1/2 text-zinc-400 hover:text-zinc-600"
                            >
                                {showCurrentPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                        </div>
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-zinc-600 dark:text-zinc-300">{t("fields.newPassword")}</label>
                        <div className="relative">
                            <input
                                type={showNewPass ? "text" : "password"}
                                value={passwordData.newPassword}
                                onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                                placeholder={t("placeholders.newPassword")}
                                className="w-full mt-2 px-3 py-2 border border-zinc-300 dark:border-white/[0.08] rounded-lg focus:outline-none focus:ring-2 focus:ring-zinc-500/20"
                            />
                            <button
                                type="button"
                                onClick={() => setShowNewPass(!showNewPass)}
                                className="absolute right-3 top-4/7 -translate-y-1/2 text-zinc-400 hover:text-zinc-600"
                            >
                                {showNewPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                        </div>
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-zinc-600 dark:text-zinc-300">{t("fields.confirmPassword")}</label>
                        <input
                            type="password"
                            value={passwordData.confirmPassword}
                            onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                            placeholder={t("placeholders.confirmPassword")}
                            className="w-full mt-2 px-3 py-2 border border-zinc-300 dark:border-white/[0.08] rounded-lg focus:outline-none focus:ring-2 focus:ring-zinc-500/20"
                        />
                    </div>
                </div>

                {passwordMessage.text && (
                    <div
                        className={`p-4 rounded-lg ${
                            passwordMessage.type === "error"
                                ? "bg-red-50 text-red-600 border border-red-100"
                                : "bg-green-50 text-emerald-600 border border-emerald-100"
                        }`}
                    >
                        {passwordMessage.text}
                    </div>
                )}

                <div className="flex justify-end">
                    <button
                        type="submit"
                        disabled={passwordSaving}
                        className="px-3 py-2 bg-zinc-900 dark:bg-zinc-200 hover:bg-zinc-700 dark:hover:bg-zinc-300 text-zinc-200 dark:text-black rounded-lg shadow-lg active:scale-95 transition-all disabled:opacity-50 flex items-center gap-2"
                    >
                        {t("security.updatePassword")}
                        {passwordSaving ? <RefreshCw className="w-4 h-4 animate-spin" /> : ""}
                    </button>
                </div>
            </form>
        </section>
    );
}
