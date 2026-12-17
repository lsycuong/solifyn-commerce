"use client";

import { useState } from "react";
import { useRouter } from "@/i18n/routing";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Copy, Monitor, Calendar, Shield, Package, User, Clock, RefreshCw, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { useDataTable, DataTable, DataTablePagination, ColumnDef } from "@/components/ui/data-table";
import { DetailedDate } from "@/components/ui/DetailedDate";
import { BackButton } from "@/components/ui/BackButton";
import Link from "next/link";
import { SalesService } from "../../services/sales.service";
import { ILicense } from "../../types/license";

interface LicenseDetailClientProps {
    id: string;
    initialData: ILicense;
    locale: string;
}

export function LicenseDetailClient({ id, initialData, locale }: LicenseDetailClientProps) {
    const t = useTranslations('Licenses');
    const tc = useTranslations('Customers');
    const tp = useTranslations('products');
    const router = useRouter();
    const queryClient = useQueryClient();

    const [pageNumber, setPageNumber] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [instanceIdToDelete, setInstanceIdToDelete] = useState<string | null>(null);

    const { data: license, isLoading } = useQuery({
        queryKey: ['sales', 'licenses', id],
        queryFn: () => SalesService.getLicenseDetails(id),
        initialData,
    });

    const { data: customerData } = useQuery({
        queryKey: ['sales', 'customers', license?.customerId],
        queryFn: () => SalesService.getCustomerDetails(license.customerId!),
        enabled: !!license?.customerId,
    });

    const toggleMutation = useMutation({
        mutationFn: () => SalesService.toggleLicense(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['sales', 'licenses', id] });
        }
    });

    const deleteInstanceMutation = useMutation({
        mutationFn: (instanceId: string) => SalesService.deleteLicenseInstance(instanceId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['sales', 'licenses', id] });
        }
    });

    const INSTANCE_COLUMNS_CONFIG = [
        { id: 'id', label: 'table.id', align: 'left' as const },
        { id: 'instanceName', label: 'detail.device', align: 'left' as const },
        { id: 'instanceId', label: 'detail.deviceId', align: 'left' as const },
        { id: 'ipAddress', label: 'detail.ip', align: 'left' as const },
        { id: 'activatedAt', label: 'detail.activatedAt', align: 'left' as const },
        { id: 'lastSeenAt', label: 'detail.lastSeen', align: 'left' as const },
        { id: 'actions', label: 'table.actions', align: 'right' as const, hideMenu: true },
    ];

    const tableState = useDataTable({
        initialColumns: INSTANCE_COLUMNS_CONFIG,
        initialSort: { key: 'activatedAt', direction: 'desc' }
    });

    const copyToClipboard = (text: string, e?: React.MouseEvent) => {
        e?.stopPropagation();
        navigator.clipboard.writeText(text);
    };

    const handleDeleteInstance = async (instanceId: string) => {
        setInstanceIdToDelete(instanceId);
        setIsConfirmOpen(true);
    };

    const handleConfirmDeleteInstance = () => {
        if (!instanceIdToDelete) return;
        deleteInstanceMutation.mutate(instanceIdToDelete);
        setIsConfirmOpen(false);
        setInstanceIdToDelete(null);
    };

    const columns: ColumnDef<any>[] = INSTANCE_COLUMNS_CONFIG.map(col => ({
        id: col.id,
        label: col.label,
        align: col.align,
        hideMenu: col.hideMenu,
        renderCell: (instance: any) => {
            if (col.id === 'id') return (
                <span className="text-xs  text-zinc-600 dark:text-zinc-300 truncate w-24 block">{instance.id}</span>
            );
            if (col.id === 'instanceName') return (
                <div className="flex items-center gap-2">
                    <Monitor className="w-3.5 h-3.5 text-zinc-400" />
                    <span className=" text-zinc-900 dark:text-zinc-200">
                        {instance.instanceName || 'Unknown Device'}
                    </span>
                </div>
            );
            if (col.id === 'instanceId') return (
                <div className="flex items-center gap-1.5 group/inst">
                    <span className="text-xs  text-zinc-600 dark:text-zinc-300">{instance.instanceId || '—'}</span>
                    {instance.instanceId && (
                        <button
                            onClick={(e) => copyToClipboard(instance.instanceId, e)}
                            className="p-1 opacity-0 group-hover/inst:opacity-100 hover:bg-zinc-100 dark:hover:bg-white/10 rounded transition-all text-zinc-400"
                        >
                            <Copy className="w-3 h-3" />
                        </button>
                    )}
                </div>
            );
            if (col.id === 'ipAddress') return (
                <span className="text-xs  text-zinc-600 dark:text-zinc-300">{instance.ipAddress || '—'}</span>
            );
            if (col.id === 'activatedAt') return (
                <DetailedDate date={instance.activatedAt} />
            );
            if (col.id === 'lastSeenAt') return (
                <DetailedDate date={instance.lastSeenAt} />
            );
            if (col.id === 'actions') return (
                <button
                    onClick={() => handleDeleteInstance(instance.id)}
                    className="p-1.5 text-zinc-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-md transition-all"
                    title={t('detail.deactivate')}
                >
                    <Trash2 className="w-4 h-4" />
                </button>
            );
            return null;
        }
    }));

    if (!license) return null;

    const instances = (license as any).instances || [];
    const paginatedInstances = instances.slice((pageNumber - 1) * pageSize, pageNumber * pageSize);

    return (
        <div className="max-w-8xl mx-auto space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                    <BackButton fallbackUrl="/sales/licenses" />
                    <div>
                        <h1 className="text-xl text-zinc-950 dark:text-zinc-200 flex items-center gap-2">
                            {license.key}
                            <button
                                onClick={() => copyToClipboard(license.key)}
                                className="p-1 hover:bg-zinc-100 dark:hover:bg-white/10 rounded transition-all text-zinc-400"
                            >
                                <Copy className="w-4 h-4" />
                            </button>
                        </h1>
                        <p className="text-zinc-600 dark:text-zinc-300">License ID: {license.id}</p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        onClick={() => toggleMutation.mutate()}
                        disabled={toggleMutation.isPending}
                        className={`px-4 py-2 rounded-lg  transition-all flex items-center gap-2 ${license.status === 'ACTIVE'
                            ? "bg-red-50 text-red-600 border border-red-100 hover:bg-red-100 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20"
                            : "bg-emerald-50 text-emerald-600 border border-emerald-100 hover:bg-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20"
                            }`}
                    >
                        {toggleMutation.isPending && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                        {license.status === 'ACTIVE' ? t('detail.disable') : t('detail.activate')}
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    <div className="border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden ">
                        <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
                            <h3 className=" text-zinc-900 dark:text-zinc-200 flex items-center gap-2">
                                <Shield className="w-4 h-4 text-zinc-400" />
                                {t('detail.summary')}
                            </h3>
                            <StatusBadge status={license.status?.toLowerCase()} t={t} />
                        </div>

                        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-6">
                            <div className="space-y-1">
                                <p className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400">{t('table.product')}</p>
                                <div className="flex items-center gap-2 mt-1">
                                    <Package className="w-4 h-4 text-zinc-400" />
                                    <Link
                                        href={`/products/${license.product?.id}`}
                                        className=" text-zinc-900 dark:text-zinc-200 hover:text-blue-500 transition-colors underline decoration-zinc-300 underline-offset-4"
                                    >
                                        {license.product?.name || 'Unknown Product'}
                                    </Link>
                                </div>
                            </div>

                            <div className="space-y-1">
                                <p className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400">{tp('fields.pricingType')}</p>
                                <div className="flex items-center gap-2 mt-1">
                                    <Shield className="w-4 h-4 text-zinc-400" />
                                    <div className="text-zinc-700 dark:text-zinc-300 ">
                                        {license.product?.pricingType === 'one_time' ? tp('pricingTypes.one_time') : tp('pricingTypes.subscription')}
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-1">
                                <p className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400">{t('table.customer')}</p>
                                <div className="flex items-center gap-2 mt-1">
                                    <User className="w-4 h-4 text-zinc-400" />
                                    {customerData ? (
                                        <Link
                                            href={`/sales/customers/${customerData.whopId || customerData.id}`}
                                            className=" text-zinc-900 dark:text-zinc-200 hover:text-blue-500 transition-colors underline decoration-zinc-300 underline-offset-4"
                                        >
                                            {customerData.name || customerData.email || '—'}
                                        </Link>
                                    ) : (
                                        <span className="text-zinc-400 italic">—</span>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-1">
                                <p className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400">{t('table.payment')}</p>
                                <div className="flex items-center gap-2 mt-1">
                                    <Shield className="w-4 h-4 text-zinc-400" />
                                    {(license as any).paymentId ? (
                                        <Link
                                            href={`/transactions/payments/${(license as any).paymentId}`}
                                            className=" text-zinc-900 dark:text-zinc-200 hover:text-blue-500 transition-colors underline decoration-zinc-300 underline-offset-4"
                                        >
                                            {(license as any).paymentId}
                                        </Link>
                                    ) : (
                                        <span className="text-zinc-400 italic">—</span>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-1">
                                <p className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400">{t('table.date')}</p>
                                <div className="flex items-center gap-2 mt-1">
                                    <Calendar className="w-4 h-4 text-zinc-400" />
                                    <div className="text-zinc-700 dark:text-zinc-300">
                                        <DetailedDate date={license.createdAt} />
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-1">
                                <p className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400">{t('table.expire')}</p>
                                <div className="flex items-center gap-2 mt-1">
                                    <Clock className="w-4 h-4 text-zinc-400" />
                                    <div className="text-zinc-700 dark:text-zinc-300">
                                        {license.expiresAt ? <DetailedDate date={license.expiresAt} /> : tc('details.unlimited')}
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-1">
                                <p className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400">{t('fields.activationLimit')}</p>
                                <div className="flex items-center gap-2 mt-1">
                                    <Monitor className="w-4 h-4 text-zinc-400" />
                                    <div className="text-zinc-700 dark:text-zinc-300 ">
                                        {instances.length} / {license.activationLimit || tc('details.unlimited')}
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-1">
                                <p className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400">{t('table.usage')}</p>
                                <div className="flex items-center gap-2 mt-1">
                                    <RefreshCw className="w-4 h-4 text-zinc-400" />
                                    <div className="text-zinc-700 dark:text-zinc-300 ">
                                        {(license as any).instancesCount}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className="flex items-center justify-between px-1">
                            <h3 className=" text-zinc-900 dark:text-zinc-200 flex items-center gap-2">
                                <Monitor className="w-4 h-4 text-zinc-400" />
                                {t('detail.activations')}
                            </h3>
                            <span className="text-xs bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 px-2 py-0.5 rounded-sm ">
                                {instances.length} {t('detail.active')}
                            </span>
                        </div>

                        <DataTable
                            data={paginatedInstances}
                            columns={columns}
                            tableState={tableState}
                            loading={isLoading}
                            emptyText={t('detail.noDevices')}
                            emptyIcon={<Monitor className="w-6 h-6" />}
                            getKey={(i) => i.id}
                            bt={t}
                        />

                        <DataTablePagination
                            pageSize={pageSize}
                            setPageSize={setPageSize}
                            pageNumber={pageNumber}
                            setPageNumber={setPageNumber}
                            totalCount={instances.length}
                        />
                    </div>
                </div>
            </div>
            <ConfirmModal
                isOpen={isConfirmOpen}
                onClose={() => setIsConfirmOpen(false)}
                onConfirm={handleConfirmDeleteInstance}
                title={t('detail.deactivateTitle') || "Deactivate Device?"}
                description={t('detail.deactivateConfirm')}
                isDestructive={true}
                isLoading={deleteInstanceMutation.isPending}
            />
        </div>
    );
}
