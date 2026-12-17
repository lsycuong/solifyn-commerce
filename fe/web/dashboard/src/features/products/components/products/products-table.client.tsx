"use client";

import { useEffect, useState, useMemo, useRef } from "react";
import { apiFetch } from "@/lib/api";
import {
    Archive, Package, MoreVertical, Share2, Loader2
} from "lucide-react";
import { Link } from "@/i18n/routing";
import { useTranslations } from "next-intl";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { CopyButton } from "@/components/ui/CopyButton";
import { Select } from "@/components/ui/Select";
import { FilterDropdown, FilterActions } from "@/components/ui/FilterDropdown";
import { useDataTable, PaginatedDataTable, DataTableViewOptions, ColumnDef, ActionMenu } from "@/components/ui/data-table";
import { useUser } from "@/context/UserContext";
import { useRouter } from "@/i18n/routing";
import { useSearchParams } from "next/navigation";
import { DetailedDate } from "@/components/ui/DetailedDate";
import { ShareLinkModal } from "../checkout-links/share-link-modal.client";
import { Toast } from "@/components/ui/Toast";
import { StatusBadge } from "@/components/ui/StatusBadge";

const INITIAL_COLUMNS_CONFIG = [
    { id: 'product', label: 'table.product', align: 'left' as const },
    { id: 'productId', label: 'table.productId', align: 'left' as const, className: 'hidden md:table-cell' },
    { id: 'pricingType', label: 'table.pricingType', align: 'left' as const, className: 'hidden md:table-cell' },
    { id: 'price', label: 'table.price', align: 'center' as const },
    { id: 'createdAt', label: 'table.createdAt', align: 'center' as const, className: 'hidden sm:table-cell' },
    { id: 'actions', label: 'table.actions', align: 'right' as const, hideMenu: true },
];

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Product } from "../../types/products";

interface ProductsTableProps {
    initialProducts: Product[];
    locale: string;
}

export function ProductsTable({ initialProducts, locale }: ProductsTableProps) {
    const queryClient = useQueryClient();
    const t = useTranslations('products.listPage');
    const tRoot = useTranslations();
    const router = useRouter();
    const searchParams = useSearchParams();

    const { data: products = [], isLoading: loading } = useQuery({
        queryKey: ['products'],
        queryFn: async () => {
            const response = await apiFetch("/products");
            return response.items || response || [];
        },
        initialData: initialProducts,
    });

    useEffect(() => {
        if (typeof window !== 'undefined') {
            const shareProductId = searchParams.get('shareProductId');
            if (shareProductId && products.length > 0) {
                const prod = (products as Product[]).find((p: Product) => p.id === shareProductId);
                if (prod) {
                    setSelectedProduct(prod);
                    setIsShareModalOpen(true);
                }
            }
        }
    }, [searchParams, products]);

    // Table States
    const [filterType, setFilterType] = useState("ALL");
    const [internalFilterType, setInternalFilterType] = useState("ALL");
    const [searchQuery, setSearchQuery] = useState("");
    const [pageNumber, setPageNumber] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const tableState = useDataTable({ initialColumns: INITIAL_COLUMNS_CONFIG, initialSort: { key: 'created_at', direction: 'desc' } });
    const [isEditColumnsOpen, setIsEditColumnsOpen] = useState(false);
    const [isFilterOpen, setIsFilterOpen] = useState(false);

    // Modals state
    const [isArchiveModalOpen, setIsArchiveModalOpen] = useState(false);
    const [isCopyModalOpen, setIsCopyModalOpen] = useState(false);
    const [isShareModalOpen, setIsShareModalOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const [isActionLoading, setIsActionLoading] = useState(false);
    const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
    const [dropdownPosition, setDropdownPosition] = useState<{ top: number, left: number } | null>(null);

    // Live business selection states
    const [liveBusinesses, setLiveBusinesses] = useState<any[]>([]);
    const [selectedLiveBusinessId, setSelectedLiveBusinessId] = useState<string>("");
    const [isFetchingLiveBusinesses, setIsFetchingLiveBusinesses] = useState(false);
    const [liveFetchError, setLiveFetchError] = useState<string | null>(null);
    const [toast, setToast] = useState<{ isOpen: boolean, message: string, type: 'success' | 'error' }>({
        isOpen: false,
        message: '',
        type: 'success'
    });

    const showToast = (message: string, type: 'success' | 'error' = 'success') => {
        setToast({ isOpen: true, message, type });
    };

    const { isLive, user } = useUser();

    const invalidateProducts = () => {
        queryClient.invalidateQueries({ queryKey: ['products'] });
    };

    const handleArchive = async () => {
        if (!selectedProduct) return;
        setIsActionLoading(true);
        try {
            await apiFetch(`/products/${selectedProduct.id}`, { method: "DELETE" });
            showToast(t('messages.archiveSuccess') || "Product archived successfully!");
            invalidateProducts();
            setIsArchiveModalOpen(false);
        } catch (error) {
            console.error(error);
            showToast(t('messages.archiveError') || "Failed to archive product", 'error');
        } finally {
            setIsActionLoading(false);
            setSelectedProduct(null);
        }
    };

    const handleDuplicate = async (product: Product) => {
        router.push(`/products/create?duplicateFrom=${product.id}`);
    };

    const fetchLiveBusinesses = async () => {
        setIsFetchingLiveBusinesses(true);
        setLiveFetchError(null);
        try {
            const getCookie = (name: string) => {
                if (typeof document === 'undefined') return undefined;
                const value = `; ${document.cookie}`;
                const parts = value.split(`; ${name}=`);
                if (parts.length === 2) return parts.pop()?.split(';').shift();
                if (typeof localStorage !== 'undefined') {
                    return localStorage.getItem(name) || undefined;
                }
                return undefined;
            };

            const liveToken = getCookie('solifyn_token_live');
            if (!liveToken) {
                throw new Error("You must be logged in to Live Mode to copy products.");
            }

            const liveUrl = process.env.NEXT_PUBLIC_API_URL_LIVE || 'http://localhost:8000';

            const liveMeData = await apiFetch("/auth/me", {
                baseUrl: liveUrl,
                isPublic: true,
                headers: {
                    Authorization: `Bearer ${liveToken}`
                }
            }) as any;

            const businesses = liveMeData?.businesses || [];
            setLiveBusinesses(businesses);

            if (businesses.length === 0) {
                throw new Error("No businesses found on your Live environment. Please create one on Live Mode first.");
            }

            // Auto-select match by Whop ID if exists, otherwise default to first
            const targetWhopId = user?.whopId;
            const match = businesses.find((b: any) => b.whopId === targetWhopId);
            if (match) {
                setSelectedLiveBusinessId(match.id);
            } else {
                setSelectedLiveBusinessId(businesses[0].id);
            }
        } catch (err: any) {
            console.error(err);
            setLiveFetchError(err?.message || "Failed to fetch Live businesses.");
            setLiveBusinesses([]);
            setSelectedLiveBusinessId("");
        } finally {
            setIsFetchingLiveBusinesses(false);
        }
    };

    const handleCopyToLive = (product: Product) => {
        setSelectedProduct(product);
        setIsCopyModalOpen(true);
        setActiveDropdown(null);
        fetchLiveBusinesses();
    };

    const onConfirmCopyToLive = async () => {
        if (!selectedProduct) return;
        if (!selectedLiveBusinessId) {
            showToast("Please select a target Live business.", "error");
            return;
        }
        setIsActionLoading(true);
        try {
            // Get live environment tokens from cookies or localStorage
            const getCookie = (name: string) => {
                if (typeof document === 'undefined') return undefined;
                const value = `; ${document.cookie}`;
                const parts = value.split(`; ${name}=`);
                if (parts.length === 2) return parts.pop()?.split(';').shift();
                if (typeof localStorage !== 'undefined') {
                    return localStorage.getItem(name) || undefined;
                }
                return undefined;
            };

            const liveToken = getCookie('solifyn_token_live');
            if (!liveToken) {
                throw new Error("You must be logged in to Live Mode to copy products.");
            }

            const liveUrl = process.env.NEXT_PUBLIC_API_URL_LIVE || 'http://localhost:8000';

            const liveBusinessId = selectedLiveBusinessId;

            const fullProduct = await apiFetch(`/products/${selectedProduct.id}`);
            const { id, createdAt, updatedAt, ...copyData } = fullProduct;

            // Prune fields that are not part of CreateProductDto or are environment-specific database IDs
            const allowedKeys = [
                'name', 'description', 'price', 'currency', 'imageUrl', 'taxCategory',
                'pricingType', 'discount', 'hasLicenseKey', 'hasDigitalDelivery',
                'hasGithubAccess', 'githubRepo', 'githubPermission', 'hasDiscordAccess',
                'discordGuildId', 'discordRoleId', 'hasFramerAccess', 'framerTemplateId',
                'isTaxInclusive', 'digitalLink', 'instructions', 'activationLimit',
                'activationMessage', 'expiryValue', 'expiryUnit',
                'billingPeriod', 'trialPeriodDays', 'expirationDays', 'statementDescriptor',
                'payWhatYouWant', 'metadata', 'customFields', 'stock', 'isListed', 'isFree',
                'licenseKey'
            ];

            const prunedData: Record<string, any> = {};
            for (const key of allowedKeys) {
                if (copyData[key] !== undefined && copyData[key] !== null) {
                    prunedData[key] = copyData[key];
                }
            }

            // Ensure pricing/numeric values are correctly typed as numbers, or deleted if empty to conform to DTO constraints
            const numericKeys = [
                'price', 'discount', 'activationLimit', 'billingPeriod', 'trialPeriodDays', 'expirationDays', 'stock'
            ];

            for (const key of numericKeys) {
                if (prunedData[key] !== undefined && prunedData[key] !== null && prunedData[key] !== '') {
                    prunedData[key] = Number(prunedData[key]);
                } else {
                    delete prunedData[key];
                }
            }

            const headers: Record<string, string> = {
                'Authorization': `Bearer ${liveToken}`,
                'x-business-id': liveBusinessId
            };

            await apiFetch("/products", {
                method: "POST",
                body: prunedData,
                baseUrl: liveUrl,
                headers
            });

            showToast(t('messages.copyToLiveSuccess') || "Product copied to Live Mode successfully!");
            setIsCopyModalOpen(false);
            // Reset state
            setLiveBusinesses([]);
            setSelectedLiveBusinessId("");
            setLiveFetchError(null);
        } catch (error: any) {
            console.error(error);
            showToast(error?.message || t('messages.copyToLiveError') || "Failed to copy product to Live Mode", 'error');
        } finally {
            setIsActionLoading(false);
            setSelectedProduct(null);
        }
    };

    const filteredProducts = useMemo(() => {
        return (products as Product[]).filter((p: Product) => {
            const matchType = filterType === "ALL" || p.pricingType?.toLowerCase() === filterType.toLowerCase();
            const matchSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
            return matchType && matchSearch;
        });
    }, [products, filterType, searchQuery]);

    const sortedProducts = [...filteredProducts].sort((a: Product, b: Product) => {
        if (!tableState.sortConfig.key || !tableState.sortConfig.direction) return 0;
        let aVal = (a as any)[tableState.sortConfig.key];
        let bVal = (b as any)[tableState.sortConfig.key];
        if (tableState.sortConfig.key === 'price') {
            aVal = Number(a.price);
            bVal = Number(b.price);
        }
        if (aVal < bVal) return tableState.sortConfig.direction === 'asc' ? -1 : 1;
        if (aVal > bVal) return tableState.sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
    });

    const paginatedProducts = sortedProducts.slice((pageNumber - 1) * pageSize, pageNumber * pageSize);

    const columns: ColumnDef<Product>[] = INITIAL_COLUMNS_CONFIG.map(col => ({
        id: col.id,
        label: col.label,
        align: col.align as 'left' | 'center' | 'right',
        hideMenu: col.hideMenu,
        className: (col as any).className,
        renderCell: (product: Product) => {
            if (col.id === 'product') return (
                <div className="flex items-center gap-4">
                    <div className="min-w-0">
                        <div className="text-zinc-900 dark:text-zinc-200 truncate tracking-tight group-hover:text-black dark:group-hover:text-zinc-200 transition-colors">{product.name}</div>
                    </div>
                </div>
            );
            if (col.id === 'productId') return (
                <div className="flex items-center gap-2 group/copy">
                    <span className="text-zinc-900 dark:text-zinc-200 truncate tracking-tight group-hover/item:text-black dark:group-hover/item:text-zinc-200 transition-colors">{product.id}</span>
                    <CopyButton value={product.id} />
                </div>
            );
            if (col.id === 'price') return (
                <div className="flex flex-col items-center">
                    <div className="text-zinc-900 dark:text-zinc-200">
                        {new Intl.NumberFormat(locale, {
                            style: 'currency',
                            currency: product.currency || 'USD',
                        }).format(Number(product.price))}
                    </div>
                    {product.discount > 0 && (
                        <span className="text-emerald-500 bg-emerald-500/10 px-1.5 py-0.5 rounded ">
                            {product.discount}% off
                        </span>
                    )}
                </div>
            );
            if (col.id === 'pricingType') {
                const type = product.pricingType?.toLowerCase();
                let status = 'one_time';
                let label: string = product.pricingType || "Single";

                if (type === 'renewal' || type === 'subscription') {
                    status = 'subscription';
                    label = t('pricingTypes.subscription');
                } else if (type === 'usage_based') {
                    status = 'usage_based';
                    label = t('pricingTypes.usage_based') || "Usage Based";
                } else if (type === 'one_time' || type === 'single') {
                    status = 'one_time';
                    label = t('pricingTypes.one_time');
                }

                return (
                    <div className="flex justify-start">
                        <StatusBadge
                            status={status}
                            t={tRoot}
                        >
                            {label}
                        </StatusBadge>
                    </div>
                );
            }
            if (col.id === 'createdAt') return (
                <DetailedDate date={product.createdAt} />
            );
            if (col.id === 'actions') return (
                <div className="flex items-center justify-end gap-2 pr-2">
                    <button
                        onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setSelectedProduct(product);
                            setIsShareModalOpen(true);
                        }}
                        className="p-2 text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-md transition-all group"
                        title="Share payment link"
                    >
                        <Share2 className="w-4 h-4 transition-transform" />
                    </button>

                    <div className="relative">
                        <button
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                const rect = e.currentTarget.getBoundingClientRect();
                                setDropdownPosition({ top: rect.bottom, left: rect.right });
                                setActiveDropdown(activeDropdown === product.id ? null : product.id);
                            }}
                            className="p-2 text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-md transition-all"
                        >
                            <MoreVertical className="w-4 h-4" />
                        </button>

                        <ActionMenu
                            isOpen={activeDropdown === product.id}
                            onClose={() => setActiveDropdown(null)}
                            position={dropdownPosition}
                            items={[
                                {
                                    label: t('actions.edit'),
                                    href: `/products/edit/${product.id}`
                                },
                                {
                                    label: t('actions.viewDetails') || "View Analytics",
                                    href: `/products/${product.id}`
                                },
                                {
                                    label: t('actions.duplicate') || "Duplicate",
                                    onClick: () => handleDuplicate(product)
                                },
                                ...(!isLive ? [{
                                    label: (isActionLoading && selectedProduct?.id === product.id)
                                        ? (t('actions.copying') || "Copying...")
                                        : (t('actions.copyToLive') || "Copy to Live Mode"),
                                    onClick: () => handleCopyToLive(product),
                                }] : []),
                                {
                                    label: t('actions.archive') || "Archive Product",
                                    onClick: () => {
                                        setSelectedProduct(product);
                                        setIsArchiveModalOpen(true);
                                    }
                                }
                            ]}
                        />
                    </div>
                </div>
            );
            return null;
        }
    }));


    return (
        <>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                    <DataTableViewOptions
                        columns={INITIAL_COLUMNS_CONFIG}
                        visibleColumns={tableState.visibleColumns}
                        onToggleVisibility={tableState.toggleVisibility}
                        isOpen={isEditColumnsOpen}
                        onToggleOpen={() => setIsEditColumnsOpen(!isEditColumnsOpen)}
                        onClose={() => setIsEditColumnsOpen(false)}
                        bt={t}
                    />
                    <FilterDropdown
                        isOpen={isFilterOpen}
                        onToggle={() => setIsFilterOpen(!isFilterOpen)}
                        onClose={() => setIsFilterOpen(false)}
                        label={t('actions.filters')}
                        hasActiveFilters={filterType !== 'ALL'}
                        width="w-72"
                    >
                        <div>
                            <h4 className="text-zinc-400 mb-3">{t('filters.filterBy')}</h4>
                            <div className="space-y-4">
                                <p className="text-zinc-600 dark:text-zinc-300">{t('table.pricingType')}</p>
                                <div className="space-y-3">
                                    {[
                                        { id: "ALL", label: t('allTypes') || "All Types" },
                                        { id: "one_time", label: t('pricingTypes.one_time') },
                                        { id: "renewal", label: t('pricingTypes.subscription') },
                                    ].map((s) => (
                                        <label key={s.id} className="flex items-center gap-3 cursor-pointer group">
                                            <div className="relative flex items-center justify-center">
                                                <input
                                                    type="radio"
                                                    name="pricingType"
                                                    checked={internalFilterType === s.id}
                                                    onChange={() => setInternalFilterType(s.id)}
                                                    className="peer hidden"
                                                />
                                                <div className="w-5 h-5 rounded-full border-2 border-zinc-200 dark:border-white/10 peer-checked:border-zinc-900 dark:peer-checked:border-white flex items-center justify-center transition-all bg-white dark:bg-[#111]">
                                                    <div className="w-2 h-2 rounded-full bg-zinc-900 dark:bg-zinc-200 scale-0 peer-checked:scale-100 transition-all" />
                                                </div>
                                            </div>
                                            <span className="text-zinc-600 dark:text-zinc-300 group-hover:text-black dark:group-hover:text-zinc-200 transition-colors">{s.label}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <FilterActions
                            onClear={() => { setInternalFilterType("ALL"); setFilterType("ALL"); setIsFilterOpen(false); }}
                            onApply={() => { setFilterType(internalFilterType); setIsFilterOpen(false); }}
                            clearLabel={t('actions.clear')}
                            applyLabel={t('actions.filter')}
                        />
                    </FilterDropdown>
                </div>
                <div className="flex items-center gap-3 w-full sm:w-auto">
                    <Link
                        href="/products/create"
                        className="inline-flex font-semibold items-center justify-center px-3 py-2 bg-[#111] dark:bg-zinc-50 hover:bg-zinc-800 dark:hover:bg-zinc-200 text-zinc-200 dark:text-black rounded-lg transition-all active:scale-95 w-full sm:w-auto text-center"
                    >
                        {t('actions.add')}
                    </Link>
                </div>
            </div>

            <PaginatedDataTable
                data={paginatedProducts}
                columns={columns}
                tableState={tableState}
                loading={loading}
                loadingText="Loading products..."
                emptyText={t('noProducts')}
                emptyIcon={<Package className="w-6 h-6" />}
                getKey={(p) => p.id}
                onRowClick={(product) => router.push(`/products/${product.id}`)}
                bt={t}
                pagination={{
                    pageSize,
                    setPageSize,
                    pageNumber,
                    setPageNumber,
                    totalCount: sortedProducts.length
                }}
            />
            <div className="flex justify-end">
                <Link
                    href="/products/archived"
                    className="inline-flex font-semibold items-center px-4 py-2 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 rounded-lg  transition-all active:scale-95"
                >
                    <Archive className="-ml-1 mr-2 h-4 w-4" />
                    {t('archived.title') || "Archived"}
                </Link>
            </div>

            <ConfirmModal
                isOpen={isArchiveModalOpen}
                onClose={() => setIsArchiveModalOpen(false)}
                onConfirm={handleArchive}
                title={t('actions.archive') + " " + (selectedProduct?.name || tRoot('common.product'))}
                description={t('messages.confirmArchive')}
                confirmText={t('messages.archiveProduct')}
                isLoading={isActionLoading}
            />

            <ConfirmModal
                isOpen={isCopyModalOpen}
                onClose={() => {
                    setIsCopyModalOpen(false);
                    setLiveBusinesses([]);
                    setSelectedLiveBusinessId("");
                    setLiveFetchError(null);
                }}
                onConfirm={onConfirmCopyToLive}
                title={t('actions.copyToLive') + " " + (selectedProduct?.name || tRoot('common.product'))}
                description={
                    <div className="mt-3 space-y-4 text-left">
                        <p className="text-zinc-650 dark:text-zinc-400 text-sm">
                            {t('messages.confirmCopyToLive') || "Are you sure you want to copy this product to Live Mode?"}
                        </p>

                        {isFetchingLiveBusinesses && (
                            <div className="flex items-center justify-center py-4 gap-2 text-zinc-500 dark:text-zinc-400 text-sm">
                                <Loader2 className="w-4 h-4 animate-spin text-zinc-600 dark:text-zinc-400" />
                                <span>Fetching Live businesses...</span>
                            </div>
                        )}

                        {!isFetchingLiveBusinesses && liveFetchError && (
                            <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-500 rounded-lg text-xs leading-relaxed">
                                {liveFetchError}
                            </div>
                        )}

                        {!isFetchingLiveBusinesses && !liveFetchError && liveBusinesses.length > 0 && (
                            <div className="space-y-1.5">
                                <label className="text-zinc-500 dark:text-zinc-400">
                                    Target Business (Live Mode)
                                </label>
                                <Select
                                    options={liveBusinesses.map((b) => {
                                        const isMatch = b.whopId === user?.whopId;
                                        return {
                                            label: `${b.title}${isMatch ? " (Current Whop Match)" : ""}`,
                                            value: b.id,
                                            searchLabel: b.title
                                        };
                                    })}
                                    value={selectedLiveBusinessId}
                                    onChange={(val) => setSelectedLiveBusinessId(val)}
                                    searchable={true}
                                    placeholder="Select a live business..."
                                    className="mt-2"
                                />
                            </div>
                        )}
                    </div>
                }
                confirmText={t('actions.copyToLive')}
                isLoading={isActionLoading}
                confirmDisabled={isFetchingLiveBusinesses || !!liveFetchError || !selectedLiveBusinessId}
            />


            <ShareLinkModal
                isOpen={isShareModalOpen}
                onClose={() => setIsShareModalOpen(false)}
                item={selectedProduct}
                locale={locale}
                mode="share"
                t={tRoot}
            />

            <Toast
                isOpen={toast.isOpen}
                onClose={() => setToast(prev => ({ ...prev, isOpen: false }))}
                message={toast.message}
                type={toast.type}
            />
        </>
    );
}
