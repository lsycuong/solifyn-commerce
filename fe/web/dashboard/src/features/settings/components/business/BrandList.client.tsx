"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useQueryClient } from "@tanstack/react-query";
import { Brand } from "../../types";
import BrandCard from "./BrandCard.client";
import { CreateEntityDrawer } from "@/features/organizations/components/CreateEntityDrawer";

interface BrandListProps {
    brands: Brand[];
    onBrandSaved: () => Promise<void>;
}

export default function BrandList({ brands, onBrandSaved }: BrandListProps) {
    const t = useTranslations("BusinessSettings");
    const queryClient = useQueryClient();
    const [expandedBrandId, setExpandedBrandId] = useState<string | null>(null);
    const [isAddBrandModalOpen, setIsAddBrandModalOpen] = useState(false);

    const handleOpenAddBrand = () => {
        setIsAddBrandModalOpen(true);
    };

    const handleAddBrandSuccess = async () => {
        setIsAddBrandModalOpen(false);
        queryClient.invalidateQueries({ queryKey: ["brands"] });
        await onBrandSaved();
    };

    return (
        <div className="space-y-6 w-full pt-4">
            <div className="flex items-center justify-between">
                <h2 className="text-lg tracking-tight text-zinc-900 dark:text-zinc-50">{t("brands.title")}</h2>
                <button
                    type="button"
                    onClick={handleOpenAddBrand}
                    className="inline-flex items-center gap-1.5 px-3 py-2.5 border border-zinc-200 dark:border-white/10 hover:bg-zinc-100 dark:hover:bg-zinc-900 rounded-lg text-xs text-zinc-800 dark:text-zinc-200 transition-all active:scale-95 cursor-pointer"
                >
                    {t("brands.addBrand")}
                </button>
            </div>

            <div className="space-y-4">
                {brands.map((brand) => (
                    <BrandCard
                        key={brand.id}
                        brand={brand}
                        isExpanded={expandedBrandId === brand.id}
                        onToggleExpand={() => setExpandedBrandId(expandedBrandId === brand.id ? null : brand.id)}
                        onBrandSaved={onBrandSaved}
                    />
                ))}
            </div>

            <CreateEntityDrawer
                isOpen={isAddBrandModalOpen}
                onClose={() => setIsAddBrandModalOpen(false)}
                onSuccess={handleAddBrandSuccess}
            />
        </div>
    );
}
