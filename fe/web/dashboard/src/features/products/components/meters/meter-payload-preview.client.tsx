"use client";

import { Code2, Sparkles, Info } from "lucide-react";
import { useTranslations } from "next-intl";
import { AggregationType, FilterGroup } from "../../types/meter";

interface PayloadPreviewProps {
    form: {
        eventName: string;
        aggregationType: AggregationType;
        aggregationKey: string;
        filters: {
            groups: FilterGroup[];
        };
    };
}

export function PayloadPreview({ form }: PayloadPreviewProps) {
    const mt = useTranslations('Meters');
    const payloadExample = {
        events: [
            {
                event_id: "<UNIQUE_ID>",
                customer_id: "<CUSTOMER_ID>",
                event_name: form.eventName || "Event Name",
                timestamp: new Date().toISOString(),
                metadata: {
                    ...(form.aggregationType !== 'COUNT' && form.aggregationKey ? { [form.aggregationKey]: "<NUMBER_VALUE>" } : {}),
                    ...form.filters.groups.reduce((acc, group) => {
                        group.conditions.forEach(c => {
                            if (c.key) acc[c.key] = "<VALUE>";
                        });
                        return acc;
                    }, {} as Record<string, string>)
                }
            }
        ]
    };

    return (
        <div className="sticky top-8 space-y-5">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Code2 className="w-3.5 h-3.5 text-zinc-400 dark:text-zinc-500" />
                    <h3 className="text-zinc-500 dark:text-zinc-400 text-sm font-medium">{mt('form.payloadPreview.title')}</h3>
                </div>

            </div>

            <div className="relative">
                <div className="relative p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">


                    <pre className=" leading-relaxed custom-scrollbar overflow-x-auto">
                        <code className="text-zinc-800 dark:text-zinc-300 text-sm">
                            <span className="text-indigo-600 dark:text-indigo-400">{"{"}</span>
                            {"\n"}  <span className="text-zinc-500 dark:text-zinc-400">"events":</span> <span className="text-indigo-600 dark:text-indigo-400">{"["}</span>
                            {"\n"}    <span className="text-indigo-600 dark:text-indigo-400">{"{"}</span>
                            {"\n"}      <span className="text-zinc-500 dark:text-zinc-400">"event_id":</span> <span className="text-emerald-600 dark:text-emerald-400">"{payloadExample.events[0].event_id}"</span>,
                            {"\n"}      <span className="text-zinc-500 dark:text-zinc-400">"customer_id":</span> <span className="text-emerald-600 dark:text-emerald-400">"{payloadExample.events[0].customer_id}"</span>,
                            {"\n"}      <span className="text-zinc-500 dark:text-zinc-400">"event_name":</span> <span className="text-emerald-600 dark:text-emerald-400">"{payloadExample.events[0].event_name}"</span>,
                            {"\n"}      <span className="text-zinc-500 dark:text-zinc-400">"timestamp":</span> <span className="text-emerald-600 dark:text-emerald-400">"{payloadExample.events[0].timestamp}"</span>,
                            {"\n"}      <span className="text-zinc-500 dark:text-zinc-400">"metadata":</span> <span className="text-indigo-600 dark:text-indigo-400">{"{"}</span>
                            {Object.entries(payloadExample.events[0].metadata).map(([key, val], idx, arr) => (
                                <span key={key}>
                                    {"\n"}        <span className="text-zinc-500 dark:text-zinc-400">"{key}":</span> <span className="text-emerald-600 dark:text-emerald-400">"{val}"</span>{idx < arr.length - 1 ? "," : ""}
                                </span>
                            ))}
                            {"\n"}      <span className="text-indigo-600 dark:text-indigo-400">{"}"}</span>
                            {"\n"}    <span className="text-indigo-600 dark:text-indigo-400">{"}"}</span>
                            {"\n"}  <span className="text-indigo-600 dark:text-indigo-400">{"]"}</span>
                            {"\n"}<span className="text-indigo-600 dark:text-indigo-400">{"}"}</span>
                        </code>
                    </pre>

                    {/* Info Box */}
                    <div className="mt-6 p-3 rounded-lg bg-zinc-100 dark:bg-white/5 border border-zinc-200 dark:border-white/5 flex gap-3 text-xs leading-normal">
                        <Info className="w-4 h-4 text-zinc-500 dark:text-zinc-400 shrink-0 mt-0.5" />
                        <p className="text-zinc-600 dark:text-zinc-500 text-zinc-650 dark:text-zinc-300">
                            {mt('form.payloadPreview.info')}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
