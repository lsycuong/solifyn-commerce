"use client";

import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import React from "react";

interface ActionMenuItem {
    label: string;
    onClick?: (e: React.MouseEvent) => void;
    href?: string;
    variant?: 'default' | 'destructive';
    disabled?: boolean;
}

interface ActionMenuProps {
    isOpen: boolean;
    onClose: () => void;
    position: { top: number, left: number } | null;
    items: ActionMenuItem[];
}

export function ActionMenu({ isOpen, onClose, position, items }: ActionMenuProps) {
    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <div
                        className="fixed inset-0 z-[60]"
                        onClick={(e) => {
                            e.stopPropagation();
                            onClose();
                        }}
                    />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 10 }}
                        style={{
                            position: 'fixed',
                            top: (position?.top || 0) + 8,
                            left: (position?.left || 0) - 208, // w-52 is 208px
                        }}
                        className="w-52 bg-white dark:bg-[#0d0d0d] border border-zinc-200 dark:border-white/10 rounded-lg shadow-xl z-[70] overflow-hidden p-1.5"
                    >
                        <div className="space-y-0.5">
                            {items.map((item, index) => {
                                const isDestructive = item.variant === 'destructive';

                                const content = (
                                    <>
                                        {item.label}
                                    </>
                                );

                                if (item.href && !item.disabled) {
                                    return (
                                        <Link
                                            key={index}
                                            href={item.href}
                                            className="flex items-center gap-2.5 px-3 py-2 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 rounded-md transition-colors group"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onClose();
                                            }}
                                        >
                                            {content}
                                        </Link>
                                    );
                                }

                                return (
                                    <React.Fragment key={index}>
                                        {item.variant === 'destructive' && <div className="h-px bg-zinc-100 dark:bg-zinc-800 my-1" />}
                                        <button
                                            disabled={item.disabled}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                if (item.onClick) item.onClick(e);
                                                onClose();
                                            }}
                                            className={`w-full flex items-center gap-2.5 px-3 py-2 transition-colors group rounded-md
                                                ${item.disabled
                                                    ? 'text-zinc-400 dark:text-zinc-600 cursor-not-allowed'
                                                    : isDestructive
                                                        ? 'text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10'
                                                        : 'text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900'
                                                }`}
                                        >
                                            {content}
                                        </button>
                                    </React.Fragment>
                                );
                            })}
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
