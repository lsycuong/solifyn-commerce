"use client";

import { Mail, Globe, RefreshCw, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslations } from "next-intl";
import { Select } from "@/components/ui/Select";
import { CurrencyOption } from "../../types";

interface BusinessInfoProps {
    whopId: string;
    supportEmail: string;
    defaultCurrency: string;
    currencies: CurrencyOption[];
    onCurrencyChange: (val: string) => Promise<void>;
    currencySaving: boolean;
    currencySaved: boolean;
    userEmail?: string;
    primaryBrandName?: string;
}

export default function BusinessInfo({
    whopId,
    supportEmail,
    defaultCurrency,
    currencies,
    onCurrencyChange,
    currencySaving,
    currencySaved,
    userEmail,
    primaryBrandName,
}: BusinessInfoProps) {
    const t = useTranslations("BusinessSettings");
    const tProd = useTranslations("products");

    const displayStoreName = primaryBrandName || "Solifyn Solutions";
    const displaySupportEmail = supportEmail || userEmail;

    return (
        <div className="border border-zinc-200 dark:border-white/10 rounded-xl px-5 pb-5 pt-3 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-1">
                    <h2 className="text-lg ">{displayStoreName}</h2>
                    {displaySupportEmail && (
                        <div className="flex items-center gap-2 text-zinc-600 dark:text-zinc-300">
                            <Mail className="w-4 h-4" />
                            <span>{displaySupportEmail}</span>
                        </div>
                    )}
                </div>
            </div>

            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pt-4 border-t border-zinc-200/50 dark:border-zinc-800">
                {/* Left Side: ID & Sync Hint */}
                <div className="space-y-3">
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-zinc-100 dark:bg-zinc-200/5 rounded-lg text-zinc-600 dark:text-zinc-300">
                        <span className="opacity-90">{t("businessId")}</span> {whopId}
                    </div>
                    <p className="text-zinc-600 dark:text-zinc-300 flex items-center gap-2 italic">
                        <Globe className="w-4 h-4 text-zinc-400" />
                        {t("sync.hint")}
                    </p>
                </div>

                {/* Right Side: Currency Select Inline */}
                <div className="space-y-2 w-full md:w-56">
                    <div className="flex items-center justify-between">
                        <label className="text-zinc-600 dark:text-zinc-300 flex items-center gap-1.5">
                            {tProd("fields.currency")}
                        </label>
                        <AnimatePresence>
                            {currencySaving && (
                                <motion.span
                                    initial={{ opacity: 0, x: 5 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0 }}
                                    className="text-zinc-400 flex items-center gap-1 animate-in fade-in"
                                >
                                    <RefreshCw className="w-3 h-3 animate-spin" /> {t("saving")}
                                </motion.span>
                            )}
                            {currencySaved && (
                                <motion.span
                                    initial={{ opacity: 0, x: 5 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0 }}
                                    className="text-emerald-500 flex items-center gap-1 animate-in fade-in"
                                >
                                    <Check className="w-3 h-3" /> {t("saved")}
                                </motion.span>
                            )}
                        </AnimatePresence>
                    </div>
                    <Select
                        value={defaultCurrency}
                        onChange={onCurrencyChange}
                        options={currencies}
                        disabled={currencySaving}
                    />
                </div>
            </div>
        </div>
    );
}
