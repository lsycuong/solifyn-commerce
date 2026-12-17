"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

interface SessionInfoProps {
    currentLoginAt: string | null;
    currentLoginIp: string;
    currentLoginLocation: string;
    lastLoginAt: string | null;
    lastLoginIp: string;
    lastLoginLocation: string;
}

export default function SessionInfo({
    currentLoginAt,
    currentLoginIp,
    currentLoginLocation,
    lastLoginAt,
    lastLoginIp,
    lastLoginLocation,
}: SessionInfoProps) {
    const t = useTranslations("AccountSettings");
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    return (
        <section className="border border-zinc-300 dark:border-white/10 rounded-xl sticky top-24">
            <div className="px-5 py-3 border-b border-zinc-300 dark:border-white/10 flex items-center gap-3">
                <h2 className="">{t("security.sessionsTitle")}</h2>
            </div>
            <div className="p-5 space-y-6">
                <div className="space-y-3">
                    <div className="space-y-1">
                        <p className="text-zinc-400">{t("security.currentLogin")}</p>
                        <p className="text-zinc-600 dark:text-zinc-300 leading-relaxed">
                            {mounted && currentLoginAt ? new Date(currentLoginAt).toLocaleString() : "N/A"}
                        </p>
                        <p className="text-zinc-400">
                            {currentLoginIp || t("security.unknown")} • {currentLoginLocation || t("security.unknown")}
                        </p>
                    </div>

                    <div className="space-y-1 pt-2 border-t border-zinc-300 dark:border-zinc-800">
                        <p className="text-zinc-400">{t("security.lastLogin")}</p>
                        <p className="text-zinc-600 dark:text-zinc-300 leading-relaxed">
                            {mounted && lastLoginAt ? new Date(lastLoginAt).toLocaleString() : "N/A"}
                        </p>
                        <p className="text-zinc-400">
                            {lastLoginIp || t("security.unknown")} • {lastLoginLocation || t("security.unknown")}
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
}
