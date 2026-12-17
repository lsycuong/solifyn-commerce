"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import { Users, X, Plus } from "lucide-react";
import { apiFetch } from "@/lib/api";

interface InviteTeamModalProps {
    isOpen: boolean;
    onClose: () => void;
    currentUserRole: "owner" | "editor" | "viewer";
    activeBusinessId: string | null;
    onSuccess: () => Promise<void>;
    showToast: (msg: string, type?: "success" | "error") => void;
}

export default function InviteTeamModal({
    isOpen,
    onClose,
    currentUserRole,
    activeBusinessId,
    onSuccess,
    showToast,
}: InviteTeamModalProps) {
    const t = useTranslations("TeamSettings");
    const [inviting, setInviting] = useState(false);
    const [rows, setRows] = useState<{ email: string; role: "editor" | "viewer" }[]>([
        { email: "", role: "editor" },
    ]);

    const handleAddRow = () => {
        setRows((prev) => [
            ...prev,
            { email: "", role: currentUserRole === "editor" ? "viewer" : "editor" },
        ]);
    };

    const updateRow = (index: number, field: "email" | "role", value: string) => {
        setRows((prev) => {
            const updated = [...prev];
            updated[index] = { ...updated[index], [field]: value };
            return updated;
        });
    };

    const handleSendInvites = async () => {
        const validRows = rows.filter((r) => r.email.trim());
        if (validRows.length === 0) return;

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const invalidEmail = validRows.find((r) => !emailRegex.test(r.email.trim()));
        if (invalidEmail) {
            showToast("Please enter valid email addresses", "error");
            return;
        }

        setInviting(true);
        try {
            await Promise.all(
                validRows.map((row) =>
                    apiFetch(`/business/${activeBusinessId}/team/invite`, {
                        method: "POST",
                        body: { email: row.email.trim(), role: row.role },
                    })
                )
            );
            showToast(t("inviteSuccess"));
            onClose();
            await onSuccess();
        } catch (err: unknown) {
            console.error("[TeamSettings] Invitation error:", err);
            const msg = err instanceof Error ? err.message : t("inviteError");
            showToast(msg, "error");
        } finally {
            setInviting(false);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        onClick={() => !inviting && onClose()}
                        className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"
                    />

                    {/* Modal Box */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 15 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 10 }}
                        transition={{ type: "spring", damping: 30, stiffness: 400, mass: 0.8 }}
                        className="relative w-full max-w-md bg-white dark:bg-[#0d0d0d] border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-visible shadow-2xl p-6 text-left"
                    >
                        {/* Top Left Circular Icon */}
                        <div className="w-12 h-12 rounded-full bg-zinc-50 dark:bg-zinc-900 flex items-center justify-center border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 dark:text-zinc-400 mb-5">
                            <Users className="w-5 h-5" />
                        </div>

                        {/* Title & Subtitle */}
                        <div className="space-y-1">
                            <h3 className="text-xl text-zinc-900 dark:text-zinc-200 tracking-tight">{t("inviteModalTitle")}</h3>
                            <p className=" text-zinc-600 dark:text-zinc-400 dark:text-zinc-400 leading-normal">{t("inviteModalSubtitle")}</p>
                        </div>

                        {/* Input Form rows */}
                        <div className="space-y-3 mt-6 max-h-[300px] overflow-y-auto no-scrollbar pr-1">
                            {rows.map((row, index) => (
                                <div
                                    key={index}
                                    className="flex items-center border border-zinc-200 dark:border-zinc-800 rounded-lg overflow-visible focus-within:ring-1 focus-within:ring-zinc-300 dark:focus-within:ring-zinc-700 transition-all"
                                >
                                    <input
                                        type="email"
                                        value={row.email}
                                        onChange={(e) => updateRow(index, "email", e.target.value)}
                                        placeholder="johndoe@example.com"
                                        className="flex-1 min-w-0 bg-transparent px-3 py-2.5  text-zinc-800 dark:text-zinc-200 outline-none placeholder:text-zinc-400 dark:placeholder:text-zinc-600"
                                        disabled={inviting}
                                    />
                                    <div className="flex p-0.5 bg-zinc-100 dark:bg-zinc-950/60 rounded-lg border border-zinc-200 dark:border-zinc-800/80 mr-1.5 shrink-0 relative">
                                        {(["editor", "viewer"] as const).map((r) => {
                                            const isActive = row.role === r;
                                            return (
                                                <button
                                                    key={r}
                                                    type="button"
                                                    disabled={inviting || currentUserRole === "editor"}
                                                    onClick={() => updateRow(index, "role", r)}
                                                    className={`relative px-3 py-1 text-xs rounded-md transition-colors font-medium select-none cursor-pointer z-10 ${isActive
                                                        ? "text-zinc-900 dark:text-zinc-200"
                                                        : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-300"
                                                        } disabled:opacity-50 disabled:cursor-not-allowed`}
                                                >
                                                    {isActive && (
                                                        <motion.div
                                                            layoutId={`active-role-${index}`}
                                                            className="absolute inset-0 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700/50  dark:shadow-none rounded-md -z-10"
                                                            transition={{ type: "spring", stiffness: 400, damping: 30 }}
                                                        />
                                                    )}
                                                    <span className="capitalize">{r === "editor" ? "Editor" : "Viewer"}</span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Add More Button */}
                        {currentUserRole !== "editor" && (
                            <button
                                type="button"
                                onClick={handleAddRow}
                                disabled={inviting}
                                className="inline-flex items-center gap-1.5  text-zinc-600 dark:text-zinc-400 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-200 mt-4 transition-colors select-none cursor-pointer disabled:opacity-50"
                            >
                                <Plus className="w-4 h-4" />
                                <span>{t("addMore")}</span>
                            </button>
                        )}

                        {/* Modal Action Buttons */}
                        <div className="flex gap-3 mt-8">
                            <button
                                type="button"
                                disabled={inviting}
                                onClick={onClose}
                                className="flex-1 px-4 py-2.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-zinc-900 dark:text-zinc-200  rounded-lg transition-colors text-center cursor-pointer disabled:opacity-50"
                            >
                                {t("close")}
                            </button>
                            <button
                                type="button"
                                disabled={inviting || rows.filter((r) => r.email.trim()).length === 0}
                                onClick={handleSendInvites}
                                className="flex-1 px-4 py-2.5 bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-200 dark:hover:bg-zinc-200 text-zinc-200 dark:text-black  rounded-lg transition-colors text-center flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                            >
                                {inviting && (
                                    <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                                )}
                                <span>{t("sendInvite")}</span>
                            </button>
                        </div>

                        {/* Close Button X */}
                        <button
                            type="button"
                            disabled={inviting}
                            onClick={onClose}
                            className="absolute top-4 right-4 p-1.5 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-white/5 rounded-lg transition-all cursor-pointer disabled:opacity-50"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
