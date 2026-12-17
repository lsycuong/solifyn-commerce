"use client";

import { Settings } from "lucide-react";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Select } from "@/components/ui/Select";
import { AggregationType } from "../../types/meter";

interface BasicInfoSectionProps {
    form: {
        name: string;
        description: string;
        eventName: string;
        aggregationType: AggregationType;
        aggregationKey: string;
        unit: string;
    };
    setForm: (form: any) => void;
}

export function BasicInfoSection({ form, setForm }: BasicInfoSectionProps) {
    const mt = useTranslations('Meters');
    return (
        <div className="space-y-6">
            <div className="flex items-center gap-2">
                <Settings className="w-4.5 h-4.5 text-zinc-400" />
                <h3 className=" text-zinc-600 dark:text-zinc-300">{mt('form.sections.basicInfo')}</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                    <label className=" text-zinc-900 dark:text-zinc-300">{mt('form.fields.name')} <span className="text-red-500">*</span></label>
                    <input
                        required
                        type="text"
                        placeholder={mt('form.fields.namePlaceholder')}
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        className="w-full px-3 py-2 mt-3 border border-zinc-200 dark:border-zinc-800 rounded-lg outline-none focus:ring-1 focus:ring-zinc-500/20 transition-all"
                    />
                    <p className="text-zinc-600 dark:text-zinc-300">{mt('form.fields.nameDesc')}</p>
                </div>

                <div className="space-y-1.5">
                    <label className=" text-zinc-900 dark:text-zinc-300">{mt('form.fields.eventName')} <span className="text-red-500">*</span></label>
                    <input
                        required
                        type="text"
                        placeholder={mt('form.fields.eventNamePlaceholder')}
                        value={form.eventName}
                        onChange={(e) => setForm({ ...form, eventName: e.target.value })}
                        className="w-full px-3 py-2 mt-3 border border-zinc-200 dark:border-zinc-800 rounded-lg outline-none focus:ring-1 focus:ring-zinc-500/20 transition-all"
                    />
                    <p className="text-zinc-600 dark:text-zinc-300">{mt('form.fields.eventNameDesc')}</p>
                </div>
            </div>

            <div className="space-y-1.5">
                <label className=" text-zinc-900 dark:text-zinc-300">{mt('form.fields.description')}</label>
                <textarea
                    placeholder={mt('form.fields.descriptionPlaceholder')}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    rows={2}
                    className="w-full px-3 py-2 mt-3 border border-zinc-200 dark:border-zinc-800 rounded-lg outline-none focus:ring-1 focus:ring-zinc-500/20 transition-all resize-none"
                />
                <p className="text-zinc-600 dark:text-zinc-300">{mt('form.fields.descriptionDesc')}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                    <label className=" text-zinc-900 dark:text-zinc-300">{mt('form.fields.aggregationType')} <span className="text-red-500">*</span></label>
                    <Select
                        value={form.aggregationType}
                        onChange={(val) => setForm({ ...form, aggregationType: val as AggregationType })}
                        options={[
                            { label: mt('form.aggregationTypes.COUNT'), value: "COUNT" },
                            { label: mt('form.aggregationTypes.SUM'), value: "SUM" },
                            { label: mt('form.aggregationTypes.MAX'), value: "MAX" },
                            { label: mt('form.aggregationTypes.LAST'), value: "LAST" }
                        ]}
                        className="rounded-lg mt-3"
                    />
                    <p className="text-zinc-600 dark:text-zinc-300">{mt('form.fields.aggregationTypeDesc')}</p>
                </div>

                {form.aggregationType !== 'COUNT' && (
                    <motion.div
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="space-y-1.5"
                    >
                        <label className=" text-zinc-900 dark:text-zinc-300">{mt('form.fields.aggregationKey')} <span className="text-red-500">*</span></label>
                        <input
                            required
                            type="text"
                            placeholder={mt('form.fields.aggregationKeyPlaceholder')}
                            value={form.aggregationKey}
                            onChange={(e) => setForm({ ...form, aggregationKey: e.target.value })}
                            className="w-full px-3 py-2 mt-3 border border-zinc-200 dark:border-zinc-800 rounded-lg outline-none focus:ring-1 focus:ring-zinc-500/20 transition-all"
                        />
                        <p className="text-zinc-600 dark:text-zinc-300">{mt('form.fields.aggregationKeyDesc')}</p>
                    </motion.div>
                )}

                <div className="space-y-1.5">
                    <label className=" text-zinc-900 dark:text-zinc-300">{mt('form.fields.unit')} <span className="text-red-500">*</span></label>
                    <input
                        required
                        type="text"
                        placeholder={mt('form.fields.unitPlaceholder')}
                        value={form.unit}
                        onChange={(e) => setForm({ ...form, unit: e.target.value })}
                        className="w-full px-3 py-2 mt-3 border border-zinc-200 dark:border-zinc-800 rounded-lg outline-none focus:ring-1 focus:ring-zinc-500/20 transition-all"
                    />
                    <p className="text-zinc-600 dark:text-zinc-300">{mt('form.fields.unitDesc')}</p>
                </div>
            </div>
        </div>
    );
}
