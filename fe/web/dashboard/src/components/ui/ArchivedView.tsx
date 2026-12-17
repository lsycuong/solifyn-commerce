"use client";

import { useEffect, useState, useMemo, useRef } from "react";
import { apiFetch } from "@/lib/api";
import {
    Archive, RotateCcw,
    Search, Loader2, CheckSquare, Square
} from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { BackButton } from "@/components/ui/BackButton";
import { motion, AnimatePresence } from "framer-motion";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { useUser } from "@/context/UserContext";

interface Column {
    key: string;
    label: string;
    align?: "left" | "center" | "right";
    width?: string;
}

interface ArchivedViewProps {
    namespace: "products" | "Collections" | "Blog" | "accounts";
    apiPath: string; // e.g., "/products" or "/collections"
    backPath: string;
    title: string;
    renderRow: (item: any, isSelected: boolean, toggleSelect: (id: string) => void, actionLoading: string | null, handleUnarchive: (id: string) => void) => React.ReactNode;
    columns: Column[];
    searchFields: string[];
}

export default function ArchivedView({
    namespace,
    apiPath,
    backPath,
    title,
    renderRow,
    columns,
    searchFields
}: ArchivedViewProps) {
    const [items, setItems] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState<string | null>(null);
    const t = useTranslations(namespace);
    const tCommon = useTranslations('products');

    const [searchQuery, setSearchQuery] = useState("");
    const [selectedIds, setSelectedIds] = useState<string[]>([]);

    const [confirmConfig, setConfirmConfig] = useState<{
        isOpen: boolean;
        title: string;
        description: string;
        onConfirm: () => void;
        confirmText: string;
    }>({
        isOpen: false,
        title: "",
        description: "",
        onConfirm: () => { },
        confirmText: ""
    });

    const { user, loading: userLoading } = useUser();
    const fetchInProgress = useRef(false);

    useEffect(() => {
        if (!userLoading && user) {
            if (fetchInProgress.current) return;
            fetchInProgress.current = true;
            fetchArchived().finally(() => fetchInProgress.current = false);
        } else if (!userLoading && !user) {
            setLoading(false);
        }
    }, [user, userLoading]);

    const fetchArchived = async () => {
        try {
            const data = await apiFetch(`${apiPath}/archived`);
            setItems(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleUnarchive = async (id: string) => {
        setConfirmConfig({
            isOpen: true,
            title: "Unarchive Item",
            description: "Are you sure you want to unarchive this item? It will be moved back to your active list.",
            confirmText: "Unarchive Now",
            onConfirm: async () => {
                setActionLoading(`unarchive-${id}`);
                try {
                    await apiFetch(`${apiPath}/${id}/unarchive`, { method: "POST" });
                    setItems(prev => prev.filter(p => p.id !== id));
                    setSelectedIds(prev => prev.filter(i => i !== id));
                    setConfirmConfig(prev => ({ ...prev, isOpen: false }));
                } catch (error) {
                    console.error(error);
                } finally {
                    setActionLoading(null);
                }
            }
        });
    };

    const toggleSelect = (id: string) => {
        setSelectedIds(prev =>
            prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
        );
    };

    const toggleSelectAll = () => {
        if (selectedIds.length === filteredItems.length) {
            setSelectedIds([]);
        } else {
            setSelectedIds(filteredItems.map(p => p.id));
        }
    };

    const filteredItems = useMemo(() => {
        return items.filter(item => {
            const query = searchQuery.toLowerCase();
            return searchFields.some(field => {
                const val = item[field];
                return val && typeof val === "string" && val.toLowerCase().includes(query);
            });
        });
    }, [items, searchQuery, searchFields]);

    if (loading && items.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
                <Loader2 className="w-8 h-8 animate-spin text-zinc-300" />
                <p className="text-zinc-600 dark:text-zinc-300 ">{t('archived.loading') || 'Loading archived items...'}</p>
            </div>
        );
    }

    return (
        <div className="space-y-8 pb-20 pt-6  max-w-8xl mx-auto">
            {/* Header */}

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <BackButton
                        fallbackUrl={backPath}
                        className="w-10 h-10 rounded-lg bg-white dark:bg-[#111] border border-zinc-300 dark:border-zinc-800 flex items-center justify-center text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 transition-all "
                    />
                    <div className="space-y-0.5">
                        <h1 className="text-xl  text-zinc-900 dark:text-zinc-200 ">
                            {title}
                        </h1>

                    </div>
                </div>
            </div>


            {/* Table */}
            <div className="bg-white dark:bg-[#111] border border-zinc-300 dark:border-zinc-800 rounded-lg overflow-hidden ">
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                        <thead>
                            <tr className="border-b border-zinc-300 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/20">
                                <th className="w-12 px-6 py-4">
                                    <button
                                        onClick={toggleSelectAll}
                                        className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors"
                                    >
                                        {selectedIds.length === filteredItems.length && filteredItems.length > 0 ? (
                                            <CheckSquare className="w-4 h-4" />
                                        ) : (
                                            <Square className="w-4 h-4" />
                                        )}
                                    </button>
                                </th>
                                {columns.map(col => (
                                    <th
                                        key={col.key}
                                        className={`px-6 py-4  text-zinc-400 tracking-tight ${col.align === 'center' ? 'text-center' : col.align === 'right' ? 'text-right' : 'text-left'}`}
                                        style={col.width ? { width: col.width } : {}}
                                    >
                                        {col.label}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-300 dark:divide-zinc-800/50">
                            <AnimatePresence mode="popLayout">
                                {filteredItems.length === 0 ? (
                                    <motion.tr
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        className="h-64"
                                    >
                                        <td colSpan={columns.length + 1} className="px-6 py-12 text-center">
                                            <div className="flex flex-col items-center gap-3">
                                                <div className="w-12 h-12 rounded-lg bg-zinc-50 dark:bg-zinc-800/50 flex items-center justify-center text-zinc-400">
                                                    <Archive className="w-6 h-6" />
                                                </div>
                                                <p className=" text-zinc-600 dark:text-zinc-300 dark:text-zinc-400">{t('archived.emptyState') || "No archived items found."}</p>
                                            </div>
                                        </td>
                                    </motion.tr>
                                ) : (
                                    filteredItems.map(item => (
                                        <motion.tr
                                            key={item.id}
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            exit={{ opacity: 0, x: -20 }}
                                            className={`group hover:bg-zinc-50/50 dark:hover:bg-zinc-800/20 transition-colors ${selectedIds.includes(item.id) ? 'bg-zinc-50/80 dark:bg-zinc-800/40' : ''}`}
                                        >
                                            {renderRow(item, selectedIds.includes(item.id), toggleSelect, actionLoading, handleUnarchive)}
                                        </motion.tr>
                                    ))
                                )}
                            </AnimatePresence>
                        </tbody>
                    </table>
                </div>
            </div>

            <ConfirmModal
                isOpen={confirmConfig.isOpen}
                onClose={() => setConfirmConfig(prev => ({ ...prev, isOpen: false }))}
                onConfirm={confirmConfig.onConfirm}
                title={confirmConfig.title}
                description={confirmConfig.description}
                confirmText={confirmConfig.confirmText}
                isLoading={!!actionLoading}
            />
        </div>
    );
}
