"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { BackButton } from "@/components/ui/BackButton";
import { createMeter, fetchMeter } from "../../services/meter.service";
import { Meter, AggregationType } from "../../types/meter";

import { BasicInfoSection } from "./meter-basic-info-section.client";
import { FilterSection } from "./meter-filter-section.client";
import { PayloadPreview } from "./meter-payload-preview.client";

interface MeterFormProps {
    initialData?: Meter;
    duplicateId?: string;
}

export function MeterFormClient({ initialData, duplicateId }: MeterFormProps) {
    const mt = useTranslations('Meters');
    const [loading, setLoading] = useState(false);
    const router = useRouter();
    const queryClient = useQueryClient();

    // TanStack Query for hydration and potential refetches
    const { data: meter } = useQuery({
        queryKey: ['meter', duplicateId || initialData?.id],
        queryFn: () => duplicateId ? fetchMeter(duplicateId) : Promise.resolve(initialData),
        initialData,
        enabled: !!(duplicateId || initialData),
        staleTime: 60_000,
    });

    const [form, setForm] = useState({
        name: meter?.name || "",
        description: meter?.description || "",
        eventName: meter?.eventName || "",
        aggregationType: meter?.aggregationType || "COUNT" as AggregationType,
        aggregationKey: meter?.aggregationKey || "",
        unit: meter?.unit || "",
        enableFiltering: !!meter?.filters,
        filters: meter?.filters || {
            matchType: "AND" as const,
            groups: [
                {
                    id: "group-1",
                    matchType: "OR" as const,
                    conditions: [
                        { key: "", operator: "equals", type: "String" as const, value: "" }
                    ]
                }
            ]
        }
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const submitData = {
                ...form,
                filters: form.enableFiltering ? form.filters : null
            };

            // Always create a new meter (Meters are immutable)
            await createMeter(submitData);

            await queryClient.invalidateQueries({ queryKey: ['meters'] });
            router.refresh();
            router.push("/products/meters");
        } catch (error) {
            console.error("Failed to save meter:", error);
        } finally {
            setLoading(false);
        }
    };

    const isDuplicate = !!duplicateId || !!initialData;

    return (
        <div className="max-w-8xl mx-auto py-8 px-4 animate-in fade-in duration-700">
            <div className="flex items-center justify-between mb-10">
                <div className="flex items-center gap-5">
                    <BackButton />
                    <div>
                        <h1 className="text-lg  text-zinc-950 dark:text-zinc-200">
                            {isDuplicate ? mt('form.duplicateMeter') : mt('form.newMeter')}
                        </h1>
                        <p className="text-xs text-zinc-600 dark:text-zinc-300">{mt('form.createDescription')}</p>
                    </div>
                </div>
                <button
                    type="submit"
                    form="meter-form"
                    disabled={loading}
                    className="px-6 py-2 bg-zinc-950 dark:bg-zinc-200 text-zinc-200 dark:text-zinc-950 rounded-lg  hover:opacity-90 active:scale-[0.99] transition-all disabled:opacity-50 flex items-center gap-2 "
                >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : (isDuplicate ? mt('form.saveChanges') : mt('form.createMeter'))}
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                {/* Left Column: Form */}
                <div className="lg:col-span-7 p-8 border border-zinc-200 dark:border-zinc-800 rounded-xl ">
                    <form id="meter-form" onSubmit={handleSubmit} className="space-y-8">
                        <BasicInfoSection form={form} setForm={setForm} />
                        <FilterSection form={form} setForm={setForm} />
                    </form>
                </div>

                {/* Right Column: Payload Example */}
                <div className="lg:col-span-5 relative">
                    <PayloadPreview form={form} />
                </div>
            </div>
        </div>
    );
}
