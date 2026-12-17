"use client";

import { useState } from "react";
import { Package, ChevronLeft, ChevronRight } from "lucide-react";
import { StoreProduct } from "@/features/manage-store/types";
import { getCurrencySymbol } from "@/lib/currencies";

const ITEMS_PER_PAGE = 6;

// Generate a deterministic background color based on a string
function getAvatarColor(name: string): string {
    const colors = [
        "#6366f1", // indigo
        "#8b5cf6", // violet
        "#ec4899", // pink
        "#f59e0b", // amber
        "#10b981", // emerald
        "#3b82f6", // blue
        "#ef4444", // red
        "#14b8a6", // teal
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
        hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
}

interface ProductVisibilitySectionProps {
    t: any;
    products: StoreProduct[];
    handleToggleProduct: (id: string) => Promise<void>;
}

export function ProductVisibilitySection({ t, products, handleToggleProduct }: ProductVisibilitySectionProps) {
    const [currentPage, setCurrentPage] = useState(1);

    const totalPages = Math.max(1, Math.ceil(products.length / ITEMS_PER_PAGE));
    const paginatedProducts = products.slice(
        (currentPage - 1) * ITEMS_PER_PAGE,
        currentPage * ITEMS_PER_PAGE
    );

    return (
        <section className=" border border-zinc-300 dark:border-white/10 rounded-xl overflow-hidden">
            <div className="px-6 py-5 border-b border-zinc-300 dark:border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-500">
                        <Package className="w-4 h-4" />
                    </div>
                    <div>
                        <h2 className=" text-zinc-900 dark:text-zinc-200">{t('products.title')}</h2>
                        <p className="text-zinc-600 dark:text-zinc-400 ">{t('products.subtitle')}</p>
                    </div>
                </div>
                {products.length > 0 && (
                    <span className="text-xs text-zinc-500 dark:text-zinc-400">
                        {products.length} {products.length === 1 ? 'product' : 'products'}
                    </span>
                )}
            </div>
            <div className="p-4">
                <div className="grid grid-cols-1 gap-3">
                    {products.length === 0 ? (
                        <div className="py-10 text-center border border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl">
                            <Package className="w-8 h-8 text-zinc-300 dark:text-zinc-700 mx-auto mb-2" />
                            <p className="text-zinc-600 dark:text-zinc-400 ">{t('products.noProducts')}</p>
                        </div>
                    ) : (
                        paginatedProducts.map((product) => {
                            const isListed = product.isListed !== false;
                            const hasImage = !!(product.imageUrl || product.image_url);
                            const productName = product.title || product.name || "";
                            const initial = productName.charAt(0).toUpperCase() || "?";
                            const avatarBg = getAvatarColor(productName);

                            return (
                                <div
                                    key={product.id}
                                    className={`flex items-center justify-between p-3 rounded-xl border transition-all ${isListed
                                        ? ' border-zinc-200 dark:border-white/10'
                                        : 'border-zinc-200/50 dark:border-zinc-800 opacity-60'
                                        }`}
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-lg overflow-hidden border border-zinc-300 dark:border-white/10 shrink-0">
                                            {hasImage ? (
                                                <img
                                                    src={product.imageUrl || ''}
                                                    alt={productName}
                                                    className="w-full h-full object-cover"
                                                />
                                            ) : (
                                                <div
                                                    className="w-full h-full flex items-center justify-center text-white font-bold text-lg select-none"
                                                    style={{ backgroundColor: avatarBg }}
                                                >
                                                    {initial}
                                                </div>
                                            )}
                                        </div>
                                        <div>
                                            <h4 className=" text-zinc-900 dark:text-zinc-200">{productName}</h4>
                                            <p className="text-zinc-600 dark:text-zinc-300">
                                                {getCurrencySymbol(product.currency || "USD")}{product.basePrice || product.price}
                                            </p>
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => handleToggleProduct(product.id)}
                                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${isListed ? 'bg-emerald-500' : 'bg-zinc-300 dark:bg-zinc-700'
                                            }`}
                                    >
                                        <span
                                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isListed ? 'translate-x-6' : 'translate-x-1'
                                                }`}
                                        />
                                    </button>
                                </div>
                            );
                        })
                    )}
                </div>

                {/* Pagination Controls */}
                {totalPages > 1 && (
                    <div className="flex items-center justify-between mt-4 pt-4 ">
                        <span className="text-xs text-zinc-500 dark:text-zinc-400">
                            Page {currentPage} of {totalPages}
                            <span className="ml-1 text-zinc-400 dark:text-zinc-600">
                                ({(currentPage - 1) * ITEMS_PER_PAGE + 1}–{Math.min(currentPage * ITEMS_PER_PAGE, products.length)} of {products.length})
                            </span>
                        </span>
                        <div className="flex items-center gap-1">
                            <button
                                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                disabled={currentPage === 1}
                                className="p-1.5 rounded-md border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                            >
                                <ChevronLeft className="w-4 h-4" />
                            </button>
                            <button
                                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                disabled={currentPage === totalPages}
                                className="p-1.5 rounded-md border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                            >
                                <ChevronRight className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </section>
    );
}
