"use client";

import { useEffect, useState, useMemo, useRef } from "react";
import { apiFetch } from "@/lib/api";
import {
    Trash2, RotateCcw,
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

interface TrashViewProps {
    namespace: "products" | "Collections" | "Blog" | "accounts";
    apiPath: string; // e.g., "/products" or "/collections"
    backPath: string;
    backLabel: string;
    title: string;
    subtitle: string;
    renderRow: (item: any, isSelected: boolean, toggleSelect: (id: string) => void, actionLoading: string | null, handleRestore: (id: string) => void, handlePermanentDelete: (id: string) => void) => React.ReactNode;
    columns: Column[];
    searchFields: string[];
}

export default function TrashView({
    namespace,
    apiPath,
    backPath,
    backLabel,
    title,
    subtitle,
    renderRow,
    columns,
    searchFields
}: TrashViewProps) {
    const [items, setItems] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState<string | null>(null);
    const t = useTranslations(namespace);
    const tCommon = useTranslations('products'); // For common actions like 'delete'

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
    const [isBulkLoading, setIsBulkLoading] = useState(false);

    const { user, loading: userLoading } = useUser();
    const fetchInProgress = useRef(false);

    useEffect(() => {
        if (!userLoading && user) {
            if (fetchInProgress.current) return;
            fetchInProgress.current = true;
            fetchTrash().finally(() => fetchInProgress.current = false);
        } else if (!userLoading && !user) {
            setLoading(false);
        }
    }, [user, userLoading]);

    const fetchTrash = async () => {
        try {
            const data = await apiFetch(`${apiPath}/trash`);
            setItems(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleRestore = async (id: string) => {
        setActionLoading(`restore-${id}`);
        try {
            await apiFetch(`${apiPath}/${id}/restore`, { method: "POST" });
            setItems(prev => prev.filter(p => p.id !== id));
            setSelectedIds(prev => prev.filter(i => i !== id));
        } catch (error) {
            console.error(error);
        } finally {
            setActionLoading(null);
        }
    };

    const handlePermanentDelete = async (id: string) => {
        setConfirmConfig({
            isOpen: true,
            title: "Permanent Delete",
            description: "Are you sure? This item will be permanently deleted and cannot be recovered.",
            confirmText: "Permanently Delete",
            onConfirm: async () => {
                setActionLoading(`delete-${id}`);
                try {
                    await apiFetch(`${apiPath}/${id}/permanent`, { method: "DELETE" });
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

    const handleBulkDelete = async () => {
        if (!selectedIds.length) return;
        setConfirmConfig({
            isOpen: true,
            title: "Bulk Permanent Delete",
            description: `Are you sure you want to permanently delete ${selectedIds.length} items? This action cannot be undone.`,
            confirmText: `Delete ${selectedIds.length} Items`,
            onConfirm: async () => {
                setIsBulkLoading(true);
                try {
                    let bulkEndpoint = "";
                    if (namespace === "products") bulkEndpoint = "/products/trash/bulk-delete";
                    else if (namespace === "Collections") bulkEndpoint = "/collections/trash/bulk-delete";
                    else if (namespace === "Blog") bulkEndpoint = "/manage-store/blog/trash/bulk-delete";
                    else if (namespace === "accounts") bulkEndpoint = "/user/customers/bulk-delete";

                    await apiFetch(`${bulkEndpoint}`, {
                        method: "POST",
                        body: JSON.stringify({ ids: selectedIds })
                    });
                    fetchTrash();
                    setSelectedIds([]);
                    setConfirmConfig(prev => ({ ...prev, isOpen: false }));
                } catch (error) {
                    console.error(error);
                } finally {
                    setIsBulkLoading(false);
                }
            }
        });
    };

    const handleEmptyTrash = async () => {
        if (!items.length) return;
        setConfirmConfig({
            isOpen: true,
            title: "Empty Trash",
            description: "Are you sure you want to empty the trash? All items here will be permanently deleted forever.",
            confirmText: "Empty Trash Now",
            onConfirm: async () => {
                setIsBulkLoading(true);
                try {
                    await apiFetch(`${apiPath}/trash/empty`, { method: "DELETE" });
                    setItems([]);
                    setSelectedIds([]);
                    setConfirmConfig(prev => ({ ...prev, isOpen: false }));
                } catch (error) {
                    console.error(error);
                } finally {
                    setIsBulkLoading(false);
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
                <p className="text-zinc-600 dark:text-zinc-300 ">{t('trash.loading') || 'Loading trash...'}</p>
            </div>
        );
    }

    return (
        <div className="space-y-8 pb-20 pt-6  max-w-8xl mx-auto">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
                <div className="space-y-1">
                    <BackButton
                        fallbackUrl={backPath}
                        className="inline-flex items-center  text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors mb-2"
                        iconClassName="w-3 h-3 mr-1"
                    >
                        {backLabel}
                    </BackButton>
                    <h1 className="text-xl  text-zinc-900 dark:text-zinc-200 tracking-tight">
                        {title}
                    </h1>
                    <p className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 ">
                        {subtitle}
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    {selectedIds.length > 0 && (
                        <button
                            onClick={handleBulkDelete}
                            className="inline-flex items-center px-4 py-2 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 rounded-lg  transition-all hover:bg-red-100 dark:hover:bg-red-500/20 "
                        >
                            {t('trash.deleteSelected', { count: selectedIds.length }) || `Delete Selected (${selectedIds.length})`}
                        </button>
                    )}
                    <button
                        onClick={handleEmptyTrash}
                        disabled={items.length === 0 || isBulkLoading}
                        className="inline-flex items-center px-6 py-2.5 bg-zinc-900 dark:bg-zinc-200 text-zinc-200 dark:text-zinc-900 rounded-lg  transition-all hover:opacity-90 disabled:opacity-30 active:scale-95 "
                    >
                        {isBulkLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                        {t('trash.emptyTrash')}
                    </button>
                </div>
            </div>

            {/* Toolbar */}
            <div className="flex flex-col lg:flex-row gap-4">
                <div className="relative flex-grow">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                    <input
                        type="text"
                        placeholder={t('fields.searchPlaceholder') || "Search in trash..."}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-11 pr-4 py-3 bg-white dark:bg-[#111] border border-zinc-300 dark:border-zinc-800 rounded-lg focus:outline-none focus:ring-1 focus:ring-zinc-400 transition-all  placeholder:text-zinc-400 "
                    />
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
                                                    <Trash2 className="w-6 h-6" />
                                                </div>
                                                <p className=" text-zinc-600 dark:text-zinc-300 dark:text-zinc-400">{t('trash.trashEmptyState')}</p>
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
                                            {renderRow(item, selectedIds.includes(item.id), toggleSelect, actionLoading, handleRestore, handlePermanentDelete)}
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
                isDestructive={true}
                isLoading={isBulkLoading || !!actionLoading}
            />
        </div>
    );
}
