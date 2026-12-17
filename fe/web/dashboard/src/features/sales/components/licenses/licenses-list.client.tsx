"use client";

import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Key } from "lucide-react";
import { useTranslations } from "next-intl";
import { useDataTable, DataTableViewOptions } from "@/components/ui/data-table";
import { SearchInput } from "@/components/ui/SearchInput";
import { FilterDropdown } from "@/components/ui/FilterDropdown";
import { DateRangePicker } from "@/components/ui/DateRangePicker";
import { LicenseModal } from "@/features/sales/components/licenses/license-modal.client";
import LiveModeGuard from "@/components/auth/LiveModeGuard";
import { SalesService } from "../../services/sales.service";
import { ILicense, LicenseStatus } from "../../types/license";
import { ICustomer } from "../../types/customer";
import { LicensesTable } from "./licenses-table.client";

interface LicensesListClientProps {
    initialLicenses: ILicense[];
    initialProducts: any[];
    initialCustomers: ICustomer[];
    locale: string;
}

const INITIAL_COLUMNS_CONFIG = [
    { id: 'id', label: 'table.id', align: 'left' as const },
    { id: 'key', label: 'table.key', align: 'left' as const },
    { id: 'product', label: 'table.product', align: 'left' as const },
    { id: 'customer', label: 'table.customer', align: 'left' as const },
    { id: 'status', label: 'table.status', align: 'center' as const },
    { id: 'created_at', label: 'table.created_at', align: 'left' as const },
];

export function LicensesListClient({
    initialLicenses,
    initialProducts,
    initialCustomers,
    locale
}: LicensesListClientProps) {
    const t = useTranslations('Licenses');
    const tPayments = useTranslations('Payments');
    const tc = useTranslations('Customers');
    const queryClient = useQueryClient();

    // Filters state
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [pageNumber, setPageNumber] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [isEditColumnsOpen, setIsEditColumnsOpen] = useState(false);
    const [showCreateModal, setShowCreateModal] = useState(false);

    const tableState = useDataTable({
        initialColumns: INITIAL_COLUMNS_CONFIG,
        initialSort: { key: 'created_at', direction: 'desc' }
    });

    // Queries
    const { data: licenses = initialLicenses, isLoading } = useQuery({
        queryKey: ['sales', 'licenses'],
        queryFn: SalesService.getLicenses,
        initialData: initialLicenses,
    });

    const { data: products = initialProducts } = useQuery({
        queryKey: ['sales', 'products'],
        queryFn: async () => {
            const res = await SalesService.getCustomers(); // Reuse customer fetch or add getProducts to service
            // For now use initial or fetch via service if added
            return initialProducts;
        },
        initialData: initialProducts
    });

    const { data: customers = initialCustomers } = useQuery({
        queryKey: ['sales', 'customers'],
        queryFn: async () => {
            const res = await SalesService.getCustomers();
            return res.items || [];
        },
        initialData: initialCustomers
    });

    // Mutations
    const toggleMutation = useMutation({
        mutationFn: SalesService.toggleLicense,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['sales', 'licenses'] });
        }
    });

    const createMutation = useMutation({
        mutationFn: async (data: any) => {
            let customerId = data.customerId;
            if (!customerId && data.customerEmail) {
                try {
                    const newCustomer = await SalesService.createCustomer({
                        name: data.customerName,
                        email: data.customerEmail,
                        phone: data.customerPhone
                    });
                    customerId = newCustomer.id;
                } catch (error: any) {
                    const searchParams = new URLSearchParams();
                    searchParams.set('email', data.customerEmail);
                    const res = await SalesService.getCustomers(searchParams);
                    const existing = res.items?.find(
                        (c: any) => c.email?.toLowerCase() === data.customerEmail.toLowerCase()
                    );
                    if (existing) {
                        customerId = existing.id;
                    } else {
                        throw error;
                    }
                }
            }

            // Map and sanitize frontend inputs for backend API
            let expiryHours: number | undefined = undefined;
            if (data.expiryValue && data.expiryValue !== "0") {
                const val = parseInt(data.expiryValue, 10);
                if (!isNaN(val) && val > 0) {
                    const unitToHours: Record<string, number> = {
                        hours: 1,
                        days: 24,
                        months: 720,
                        years: 8760
                    };
                    expiryHours = val * (unitToHours[data.expiryUnit] || 24);
                }
            }

            const activationLimit = (data.activationLimit && data.activationLimit.trim() !== "")
                ? parseInt(data.activationLimit, 10)
                : undefined;

            return SalesService.createLicense({
                productId: data.productId,
                customerId,
                key: data.licenseKey && data.licenseKey.trim() !== "" ? data.licenseKey.trim() : undefined,
                expiryHours,
                activationLimit: (activationLimit !== undefined && !isNaN(activationLimit)) ? activationLimit : undefined,
                activationMessage: data.activationMessage && data.activationMessage.trim() !== "" ? data.activationMessage.trim() : undefined
            });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['sales', 'licenses'] });
            setShowCreateModal(false);
        }
    });

    // Filtering logic (Client-side for now to match legacy behavior but better structured)
    const filteredData = useMemo(() => {
        return licenses.filter(l => {
            const matchSearch =
                l.key?.toLowerCase().includes(search.toLowerCase()) ||
                l.customer?.email?.toLowerCase().includes(search.toLowerCase()) ||
                l.customer?.name?.toLowerCase().includes(search.toLowerCase()) ||
                l.product?.name?.toLowerCase().includes(search.toLowerCase());

            const matchStatus = statusFilter === "all" ||
                l.status?.toUpperCase() === statusFilter.toUpperCase();

            const matchDate = (!startDate || !endDate) || (
                l.createdAt &&
                new Date(l.createdAt) >= new Date(startDate) &&
                new Date(l.createdAt) <= new Date(endDate + 'T23:59:59')
            );

            return matchSearch && matchStatus && matchDate;
        });
    }, [licenses, search, statusFilter, startDate, endDate]);

    const sortedData = useMemo(() => {
        return [...filteredData].sort((a, b) => {
            if (!tableState.sortConfig.key) return 0;
            const direction = tableState.sortConfig.direction === 'asc' ? 1 : -1;

            let aVal = a[tableState.sortConfig.key as keyof ILicense];
            let bVal = b[tableState.sortConfig.key as keyof ILicense];

            if (tableState.sortConfig.key === 'product') {
                aVal = a.product?.name || "";
                bVal = b.product?.name || "";
            }

            if (aVal! < bVal!) return -1 * direction;
            if (aVal! > bVal!) return 1 * direction;
            return 0;
        });
    }, [filteredData, tableState.sortConfig]);

    const paginatedData = sortedData.slice((pageNumber - 1) * pageSize, pageNumber * pageSize);

    const handleCreate = (data: any) => {
        // Transform data if needed
        createMutation.mutate(data);
    };

    return (
        <LiveModeGuard>
            <div className="space-y-8 pb-20 pt-6">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div className="space-y-1.5">
                        <h1 className="text-xl  text-zinc-900 dark:text-zinc-200 tracking-tight flex items-center gap-3">
                            <Key className="w-6 h-6" />
                            {t('title')}
                        </h1>
                        <p className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 ">
                            {t('subtitle')}
                        </p>
                    </div>
                </div>

                {/* Toolbar */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 w-full">
                    <div className="flex flex-wrap items-center gap-3">
                        <SearchInput
                            placeholder={t('filters.search')}
                            value={search}
                            onChange={setSearch}
                        />
                        <DataTableViewOptions
                            columns={INITIAL_COLUMNS_CONFIG}
                            visibleColumns={tableState.visibleColumns}
                            onToggleVisibility={tableState.toggleVisibility}
                            isOpen={isEditColumnsOpen}
                            onToggleOpen={() => setIsEditColumnsOpen(!isEditColumnsOpen)}
                            onClose={() => setIsEditColumnsOpen(false)}
                            bt={t}
                        />
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <FilterDropdown
                            isOpen={isFilterOpen}
                            onToggle={() => setIsFilterOpen(!isFilterOpen)}
                            onClose={() => setIsFilterOpen(false)}
                            label={tPayments('actions.filters')}
                            hasActiveFilters={statusFilter !== 'all'}
                            width="w-64"
                        >
                            {/* Filter content - simplified for brevity here */}
                            <div className="space-y-3 p-1">
                                <h4 className=" text-zinc-400 tracking-widest">{t('filters.status')}</h4>
                                {['all', 'ACTIVE', 'SOLD', 'REVOKED'].map(s => (
                                    <label key={s} className="flex items-center gap-3 cursor-pointer group py-0.5">
                                        <input
                                            type="radio"
                                            checked={statusFilter === s}
                                            onChange={() => setStatusFilter(s)}
                                            className="hidden"
                                        />
                                        <div className={`w-4 h-4 rounded-full border-2 ${statusFilter === s ? 'border-zinc-900 dark:border-white' : 'border-zinc-200 dark:border-white/10'} flex items-center justify-center transition-all`}>
                                            {statusFilter === s && <div className="w-1.5 h-1.5 rounded-full bg-zinc-900 dark:bg-zinc-200" />}
                                        </div>
                                        <span className=" text-zinc-600 dark:text-zinc-300 group-hover:text-black dark:group-hover:text-zinc-200 capitalize">
                                            {s.toLowerCase()}
                                        </span>
                                    </label>
                                ))}
                            </div>
                        </FilterDropdown>

                        <DateRangePicker
                            startDate={startDate}
                            endDate={endDate}
                            onApply={(start, end) => { setStartDate(start); setEndDate(end); }}
                            onClear={() => { setStartDate(""); setEndDate(""); }}
                            t={tPayments}
                        />

                        <button
                            onClick={() => setShowCreateModal(true)}
                            className="inline-flex items-center px-3 py-2 bg-[#111] dark:bg-zinc-50 hover:bg-zinc-800 dark:hover:bg-zinc-200 text-zinc-200 dark:text-black rounded-md  transition-all active:scale-95"
                        >
                            {t('actions.generate')}
                        </button>
                    </div>
                </div>

                {/* Table */}
                <LicensesTable
                    licenses={paginatedData}
                    customers={customers}
                    tableState={tableState}
                    loading={isLoading}
                    onToggleStatus={(id) => toggleMutation.mutate(id)}
                    pagination={{
                        pageSize,
                        setPageSize,
                        pageNumber,
                        setPageNumber,
                        totalCount: sortedData.length
                    }}
                />

                <LicenseModal
                    isOpen={showCreateModal}
                    onClose={() => setShowCreateModal(false)}
                    onApply={handleCreate}
                    products={products}
                    customers={customers}
                    showProductSelect={true}
                    showCustomerSelect={true}
                    isCreating={createMutation.isPending}
                    t={t}
                    tc={tc}
                />
            </div>
        </LiveModeGuard>
    );
}
