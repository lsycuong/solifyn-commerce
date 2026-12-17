"use client";

import { useRef, useState } from "react";
import { User, RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";
import { useUser } from "@/context/UserContext";
import { getActiveSession } from "@/lib/api";

interface ProfileFormProps {
    firstName: string;
    lastName: string;
    avatarUrl: string;
    onUpdateField: (field: "firstName" | "lastName" | "avatarUrl", value: string) => void;
}

export default function ProfileForm({
    firstName,
    lastName,
    avatarUrl,
    onUpdateField,
}: ProfileFormProps) {
    const t = useTranslations("AccountSettings");
    const { updateUser } = useUser();
    const avatarInputRef = useRef<HTMLInputElement>(null);
    const [uploadingAvatar, setUploadingAvatar] = useState(false);

    const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploadingAvatar(true);
        const formData = new FormData();
        formData.append("file", file);

        try {
            const { apiUrl, token } = getActiveSession();

            const res = await fetch(`${apiUrl}/upload`, {
                method: "POST",
                headers: token ? { Authorization: `Bearer ${token}` } : {},
                body: formData,
            });

            if (!res.ok) throw new Error("Upload failed");
            const data = await res.json();

            const relativeUrl = data.url.startsWith("/") ? data.url : `/${data.url}`;
            const finalUrl = data.url.startsWith("http") ? data.url : `${apiUrl}${relativeUrl}`;

            onUpdateField("avatarUrl", finalUrl);
            updateUser({ avatarUrl: finalUrl });
        } catch (error) {
            console.error("Avatar upload error:", error);
        } finally {
            setUploadingAvatar(false);
        }
    };

    return (
        <section className="border border-zinc-300 dark:border-white/10 rounded-xl overflow-hidden">
            <div className="px-5 py-3 border-b border-zinc-300 dark:border-white/10 flex items-center gap-3">
                <h2 className="">{t("sections.profile")}</h2>
            </div>
            <div className="p-5 space-y-8">
                {/* Avatar Upload */}
                <div className="flex flex-col sm:flex-row items-center gap-8">
                    <div
                        onClick={() => avatarInputRef.current?.click()}
                        className="relative group/avatar cursor-pointer"
                    >
                        <div className="w-16 h-16 rounded-lg bg-zinc-100 dark:bg-zinc-200/5 border-2 border-dashed border-zinc-300 dark:border-white/10 overflow-hidden flex items-center justify-center">
                            {uploadingAvatar ? (
                                <RefreshCw className="w-4 h-4 animate-spin text-zinc-400" />
                            ) : avatarUrl ? (
                                <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                            ) : (
                                <User className="w-8 h-8 text-zinc-300" />
                            )}
                        </div>
                        <input
                            ref={avatarInputRef}
                            type="file"
                            className="hidden"
                            accept="image/*"
                            onChange={handleAvatarUpload}
                        />
                    </div>
                    <div className="space-y-1 text-center sm:text-left">
                        <h3 className="">{t("fields.avatar")}</h3>
                        <p className="text-zinc-600 dark:text-zinc-300">{t("fields.avatarHint")}</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                        <label className="text-zinc-600 dark:text-zinc-300">{t("fields.firstName")}</label>
                        <input
                            type="text"
                            value={firstName}
                            onChange={(e) => onUpdateField("firstName", e.target.value)}
                            placeholder={t("placeholders.firstName")}
                            className="w-full mt-2 px-3 py-2 bg-transparent border border-zinc-300 dark:border-white/[0.08] rounded-lg focus:outline-none focus:ring-2 focus:ring-zinc-500/20"
                        />
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-zinc-600 dark:text-zinc-300">{t("fields.lastName")}</label>
                        <input
                            type="text"
                            value={lastName}
                            onChange={(e) => onUpdateField("lastName", e.target.value)}
                            placeholder={t("placeholders.lastName")}
                            className="w-full mt-2 px-3 py-2 bg-transparent border border-zinc-300 dark:border-white/[0.08] rounded-lg focus:outline-none focus:ring-2 focus:ring-zinc-500/20"
                        />
                    </div>
                </div>
            </div>
        </section>
    );
}
