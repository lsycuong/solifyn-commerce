"use client";

import { Filter, Trash2, Plus } from "lucide-react";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Select } from "@/components/ui/Select";
import { FilterCondition, FilterGroup } from "../../types/meter";

interface FilterSectionProps {
    form: {
        enableFiltering: boolean;
        filters: {
            matchType: 'AND' | 'OR';
            groups: FilterGroup[];
        };
    };
    setForm: (form: any) => void;
}

export function FilterSection({ form, setForm }: FilterSectionProps) {
    const mt = useTranslations('Meters');
    const addGroup = () => {
        setForm({
            ...form,
            filters: {
                ...form.filters,
                groups: [
                    ...form.filters.groups,
                    {
                        id: `group-${form.filters.groups.length + 1}`,
                        matchType: "OR",
                        conditions: [{ key: "", operator: "equals", type: "String", value: "" }]
                    }
                ]
            }
        });
    };

    const removeGroup = (groupId: string) => {
        setForm({
            ...form,
            filters: {
                ...form.filters,
                groups: form.filters.groups.filter(g => g.id !== groupId)
            }
        });
    };

    const addCondition = (groupId: string) => {
        setForm({
            ...form,
            filters: {
                ...form.filters,
                groups: form.filters.groups.map(g =>
                    g.id === groupId
                        ? { ...g, conditions: [...g.conditions, { key: "", operator: "equals", type: "String", value: "" }] }
                        : g
                )
            }
        });
    };

    const updateCondition = (groupId: string, index: number, field: keyof FilterCondition, value: string | number | boolean) => {
        setForm({
            ...form,
            filters: {
                ...form.filters,
                groups: form.filters.groups.map(g =>
                    g.id === groupId
                        ? {
                            ...g,
                            conditions: g.conditions.map((c, i) => i === index ? { ...c, [field]: value } : c)
                        }
                        : g
                )
            }
        });
    };

    return (
        <div className="space-y-5">
            <div className="flex items-center justify-between pb-2">
                <div className="flex items-center gap-2">
                    <Filter className="w-4.5 h-4.5 text-zinc-400" />
                    <h3 className=" text-zinc-600 dark:text-zinc-300">{mt('form.sections.eventFiltering')}</h3>
                </div>
                <div
                    onClick={() => setForm({ ...form, enableFiltering: !form.enableFiltering })}
                    className={`w-11 h-6 rounded-full transition-all cursor-pointer relative ${form.enableFiltering ? "bg-zinc-950 dark:bg-zinc-200" : "bg-zinc-200 dark:bg-zinc-800"}`}
                >
                    <div className={`absolute top-0.5 w-5 h-5 rounded-full transition-all ${form.enableFiltering ? "right-0.5 bg-white dark:bg-zinc-900" : "left-0.5 bg-zinc-400"}`} />
                </div>
            </div>

            {form.enableFiltering && (
                <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="space-y-6"
                >
                    <div className="flex items-center gap-3">
                        <span className="text-zinc-600 dark:text-zinc-300">{mt('form.filters.match')}</span>
                        <div className="w-20">
                            <Select
                                value={form.filters.matchType}
                                onChange={(val) => setForm({ ...form, filters: { ...form.filters, matchType: val as any } })}
                                options={[{ label: "AND", value: "AND" }, { label: "OR", value: "OR" }]}
                                className="py-1 text-xs"
                            />
                        </div>
                        <span className="text-zinc-600 dark:text-zinc-300">{mt('form.filters.ofGroups')}</span>
                    </div>

                    <div className="space-y-5 ">
                        {form.filters.groups.map((group, gIdx) => (
                            <div key={group.id} className="relative p-5 rounded-lg border border-zinc-200 dark:border-zinc-800 space-y-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <span className="text-zinc-600 dark:text-zinc-300">{mt('form.filters.group')} {gIdx + 1}</span>
                                        <div className="w-20">
                                            <Select
                                                value={group.matchType}
                                                onChange={(val) => {
                                                    const newGroups = [...form.filters.groups];
                                                    newGroups[gIdx].matchType = val as any;
                                                    setForm({ ...form, filters: { ...form.filters, groups: newGroups } });
                                                }}
                                                options={[{ label: "AND", value: "AND" }, { label: "OR", value: "OR" }]}
                                                className="py-1 text-xs"
                                            />
                                        </div>
                                        <span className="text-zinc-600 dark:text-zinc-300">{mt('form.filters.conditionsMatch')}</span>
                                    </div>
                                    {form.filters.groups.length > 1 && (
                                        <button
                                            type="button"
                                            onClick={() => removeGroup(group.id)}
                                            className="p-1.5 text-zinc-400 hover:text-red-500 transition-colors"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    )}
                                </div>

                                <div className="space-y-3">
                                    {group.conditions.map((condition, cIdx) => (
                                        <div key={cIdx} className="flex flex-col md:flex-row items-start md:items-center gap-2">
                                            <input
                                                placeholder={mt('form.filters.keyPlaceholder')}
                                                value={condition.key}
                                                onChange={(e) => updateCondition(group.id, cIdx, "key", e.target.value)}
                                                className="w-full md:w-48 px-3 py-2 border border-zinc-200 dark:border-zinc-700 rounded-lg outline-none focus:ring-1 focus:ring-zinc-500/10"
                                            />
                                            <div className="w-full md:w-32">
                                                <Select
                                                    value={condition.operator}
                                                    onChange={(val) => updateCondition(group.id, cIdx, "operator", val)}
                                                    options={[
                                                        { label: mt('form.filters.operators.equals'), value: "equals" },
                                                        { label: mt('form.filters.operators.not_equals'), value: "not_equals" },
                                                        { label: mt('form.filters.operators.less_than'), value: "less_than" },
                                                        { label: mt('form.filters.operators.greater_than'), value: "greater_than" },
                                                        { label: mt('form.filters.operators.contains'), value: "contains" }
                                                    ]}
                                                    className="py-1 text-xs"
                                                />
                                            </div>
                                            <div className="w-full md:w-24">
                                                <Select
                                                    value={condition.type}
                                                    onChange={(val) => updateCondition(group.id, cIdx, "type", val as any)}
                                                    options={[{ label: mt('form.filters.types.String'), value: "String" }, { label: mt('form.filters.types.Number'), value: "Number" }]}
                                                    className="py-1 text-xs"
                                                />
                                            </div>
                                            <input
                                                placeholder={mt('form.filters.valuePlaceholder')}
                                                value={condition.value.toString()}
                                                onChange={(e) => updateCondition(group.id, cIdx, "value", e.target.value)}
                                                className="flex-1 w-full px-3 py-2 border border-zinc-200 dark:border-zinc-700 rounded-lg outline-none focus:ring-1 focus:ring-zinc-500/10"
                                            />
                                            {group.conditions.length > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        const newGroups = [...form.filters.groups];
                                                        newGroups[gIdx].conditions = newGroups[gIdx].conditions.filter((_, i) => i !== cIdx);
                                                        setForm({ ...form, filters: { ...form.filters, groups: newGroups } });
                                                    }}
                                                    className="p-1.5 text-zinc-400 hover:text-red-500 transition-colors"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>

                                <button
                                    type="button"
                                    onClick={() => addCondition(group.id)}
                                    className="flex items-center gap-1.5 text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors mt-4"
                                >
                                    <Plus className="w-4 h-4" />
                                    {mt('form.filters.addCondition')}
                                </button>
                            </div>
                        ))}
                    </div>

                    <button
                        type="button"
                        onClick={addGroup}
                        className="w-full py-3 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-lg flex items-center justify-center gap-2 text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-700 hover:text-zinc-900 dark:hover:text-zinc-200 transition-all group"
                    >
                        <Plus className="w-3.5 h-3.5 group-hover:scale-105 transition-transform" />
                        <span className="text-xs ">{mt('form.filters.addGroup')}</span>
                    </button>
                </motion.div>
            )}
        </div>
    );
}
