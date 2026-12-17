"use client";

import { useState } from "react";
import { apiFetch } from "@/lib/api";
import { RotateCcw, Package } from "lucide-react";
import { useTranslations } from "next-intl";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { useDataTable, PaginatedDataTable, ColumnDef } from "@/components/ui/data-table";
import { DetailedDate } from "@/components/ui/DetailedDate";
import { Toast } from "@/components/ui/Toast";
import { BackButton } from "@/components/ui/BackButton";
import LiveModeGuard from "@/components/auth/LiveModeGuard";

const INITIAL_COLUMNS_CONFIG = [
  { id: 'product', label: 'table.product', align: 'left' as const },
  { id: 'taxCategory', label: 'table.taxCategory', align: 'center' as const },
  { id: 'price', label: 'table.price', align: 'center' as const },
  { id: 'pricingType', label: 'table.pricingType', align: 'center' as const },
  { id: 'createdAt', label: 'table.createdAt', align: 'center' as const },
  { id: 'actions', label: 'table.actions', align: 'right' as const, hideMenu: true },
];

interface ArchivedProductsTableProps {
  initialProducts: any[];
}

export function ArchivedProductsTable({ initialProducts }: ArchivedProductsTableProps) {
  const [products, setProducts] = useState<any[]>(initialProducts);
  const t = useTranslations('products.listPage');

  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const tableState = useDataTable({
    initialColumns: INITIAL_COLUMNS_CONFIG,
    initialSort: { key: 'created_at', direction: 'desc' }
  });

  const [isUnarchiveModalOpen, setIsUnarchiveModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [toast, setToast] = useState<{ isOpen: boolean, message: string, type: 'success' | 'error' }>({
    isOpen: false,
    message: '',
    type: 'success'
  });

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ isOpen: true, message, type });
  };

  const handleUnarchive = async () => {
    if (!selectedProduct) return;
    setIsActionLoading(true);
    try {
      await apiFetch(`/products/${selectedProduct.id}/unarchive`, { method: "POST" });
      showToast(t('messages.unarchiveSuccess') || "Product unarchived successfully!");
      setProducts(prev => prev.filter(p => p.id !== selectedProduct.id));
      setIsUnarchiveModalOpen(false);
    } catch (error) {
      console.error(error);
      showToast(t('messages.unarchiveError') || "Failed to unarchive product", 'error');
    } finally {
      setIsActionLoading(false);
      setSelectedProduct(null);
    }
  };

  const sortedProducts = [...products].sort((a, b) => {
    if (!tableState.sortConfig.key || !tableState.sortConfig.direction) return 0;
    let aVal = a[tableState.sortConfig.key];
    let bVal = b[tableState.sortConfig.key];
    if (tableState.sortConfig.key === 'price') {
      aVal = Number(a.price);
      bVal = Number(b.price);
    }
    if (aVal < bVal) return tableState.sortConfig.direction === 'asc' ? -1 : 1;
    if (aVal > bVal) return tableState.sortConfig.direction === 'asc' ? 1 : -1;
    return 0;
  });

  const paginatedProducts = sortedProducts.slice((pageNumber - 1) * pageSize, pageNumber * pageSize);

  const columns: ColumnDef<any>[] = INITIAL_COLUMNS_CONFIG.map(col => ({
    id: col.id,
    label: col.label,
    align: col.align as 'left' | 'center' | 'right',
    hideMenu: col.hideMenu,
    renderCell: (product: any) => {
      if (col.id === 'product') return (
        <div className="flex items-center gap-4 opacity-70">
          <div className="min-w-0">
            <div className="text-zinc-900 dark:text-zinc-200 truncate tracking-tight">{product.name}</div>
            <div className="text-zinc-400">{product.brand || "Independent"}</div>
          </div>
        </div>
      );
      if (col.id === 'taxCategory') return (
        <div className="text-center">
          <span className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400">
            {product.taxCategory || "—"}
          </span>
        </div>
      );
      if (col.id === 'price') return (
        <div className="flex flex-col items-center opacity-70">
          <div className="text-zinc-900 dark:text-zinc-200">
            ${Number(product.price).toFixed(2)}
          </div>
        </div>
      );
      if (col.id === 'pricingType') {
        const type = product.pricingType?.toLowerCase();
        const isSubscription = type === 'subscription' || type === 'renewal';
        let label = product.pricingType || "Single";
        if (type === 'renewal' || type === 'subscription') label = t('pricingTypes.subscription');
        else if (type === 'one_time' || type === 'single') label = t('pricingTypes.one_time');

        return (
          <div className="flex justify-center">
            <span className={` px-2 py-0.5 rounded-md border transition-colors ${isSubscription
              ? "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-500/10 dark:text-purple-400 dark:border-purple-500/20"
              : "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20"
              }`}>
              {label}
            </span>
          </div>
        );
      }
      if (col.id === 'createdAt') return (
        <div className="opacity-70">
          <DetailedDate date={product.createdAt} />
        </div>
      );
      if (col.id === 'actions') return (
        <div className="flex items-center justify-end gap-2 pr-2">
          <button
            onClick={() => {
              setSelectedProduct(product);
              setIsUnarchiveModalOpen(true);
            }}
            className="p-2 text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-all"
            title="Recover product"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      );
      return null;
    }
  }));

  return (
    <LiveModeGuard>
      <div className="space-y-8 pb-20 pt-6  max-w-8xl mx-auto">
        <div className="flex items-center gap-4">
          <BackButton fallbackUrl="/products" />
          <h1 className="text-xl  text-zinc-900 dark:text-zinc-200 ">
            {t('archived.title') || "Archived Products"}
          </h1>
        </div>

        <PaginatedDataTable
          data={paginatedProducts}
          columns={columns}
          tableState={tableState}
          emptyText={t('archived.emptyState') || "No archived products found."}
          emptyIcon={<Package className="w-6 h-6" />}
          getKey={(p) => p.id}
          bt={t}
          pagination={{
            pageSize,
            setPageSize,
            pageNumber,
            setPageNumber,
            totalCount: products.length
          }}
        />

        <ConfirmModal
          isOpen={isUnarchiveModalOpen}
          onClose={() => setIsUnarchiveModalOpen(false)}
          onConfirm={handleUnarchive}
          title={(t('actions.unarchive') || "Unarchive") + " " + (selectedProduct?.name || "")}
          description={t('messages.confirmUnarchive') || "Are you sure you want to unarchive this product? It will be moved back to your active list."}
          confirmText={t('actions.unarchive') || "Unarchive"}
          isLoading={isActionLoading}
        />

        <Toast
          isOpen={toast.isOpen}
          onClose={() => setToast(prev => ({ ...prev, isOpen: false }))}
          message={toast.message}
          type={toast.type}
        />
      </div>
    </LiveModeGuard>
  );
}
