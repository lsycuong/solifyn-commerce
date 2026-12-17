"use client";

import { useState, useMemo } from "react";
import { apiFetch } from "@/lib/api";
import { Plus, Archive, Layers, Share2, MoreVertical } from "lucide-react";
import { Link, useRouter } from "@/i18n/routing";
import { useTranslations, useLocale } from "next-intl";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { useDataTable, PaginatedDataTable, DataTableViewOptions, ColumnDef, ActionMenu } from "@/components/ui/data-table";
import { ShareLinkModal } from "../checkout-links/share-link-modal.client";
import LiveModeGuard from "@/components/auth/LiveModeGuard";

const INITIAL_COLUMNS_CONFIG = [
  { id: 'name', label: 'table.name', align: 'left' as const },
  { id: 'products', label: 'table.products', align: 'center' as const },
  { id: 'actions', label: 'table.actions', align: 'right' as const, hideMenu: true }
];

interface CollectionsTableProps {
  initialCollections: any[];
}

export function CollectionsTable({ initialCollections }: CollectionsTableProps) {
  const [collections, setCollections] = useState<any[]>(initialCollections);
  const t = useTranslations('Collections');
  const tRoot = useTranslations();
  const locale = useLocale();
  const tProd = useTranslations('products');
  const router = useRouter();

  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const tableState = useDataTable({ initialColumns: INITIAL_COLUMNS_CONFIG, initialSort: { key: 'created_at', direction: 'desc' } });

  const [isEditColumnsOpen, setIsEditColumnsOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isArchiveModalOpen, setIsArchiveModalOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [dropdownPosition, setDropdownPosition] = useState<{ top: number, left: number } | null>(null);

  const fetchCollections = async () => {
    try {
      const data = await apiFetch("/collections");
      setCollections(data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleDelete = async () => {
    if (!selectedItem) return;
    setIsActionLoading(true);
    try {
      await apiFetch(`/collections/${selectedItem.id}`, { method: "DELETE" });
      fetchCollections();
      setIsDeleteModalOpen(false);
    } catch (error) {
      console.error(error);
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleArchive = async () => {
    if (!selectedItem) return;
    setIsActionLoading(true);
    try {
      await apiFetch(`/collections/${selectedItem.id}`, { method: "DELETE" });
      fetchCollections();
      setIsArchiveModalOpen(false);
    } catch (error) {
      console.error(error);
    } finally {
      setIsActionLoading(false);
      setSelectedItem(null);
    }
  };

  const columns: ColumnDef<any>[] = INITIAL_COLUMNS_CONFIG.map(col => ({
    id: col.id,
    label: col.label,
    align: col.align as 'left' | 'center' | 'right',
    hideMenu: col.hideMenu,
    className: (col as any).className,
    renderCell: (collection: any) => {
      if (col.id === 'name') return (
        <Link href={`/products/collections/edit/${collection.id}`} className="flex items-center gap-4 group/item">
          <div className=" text-zinc-900 dark:text-zinc-200 truncate tracking-tight group-hover/item:text-black dark:group-hover/item:text-zinc-200 transition-colors">
            {collection.name}
          </div>
        </Link>
      );
      if (col.id === 'products') return (
        <span className="px-2 py-1 rounded-md text-zinc-600 dark:text-zinc-300 inline-block">
          {t('stats.count_simple', { count: collection.products?.length || 0 })}
        </span>
      );
      if (col.id === 'actions') return (
        <div className="flex items-center justify-end gap-2 pr-2">
          <button
            onClick={(e) => {
              e.preventDefault();
              setSelectedItem(collection);
              setIsShareModalOpen(true);
            }}
            className="p-2 text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-md transition-all group"
          >
            <Share2 className="w-4 h-4" />
          </button>

          <div className="relative">
            <button
              onClick={(e) => {
                e.preventDefault();
                const rect = e.currentTarget.getBoundingClientRect();
                setDropdownPosition({ top: rect.bottom, left: rect.right });
                setActiveDropdown(activeDropdown === collection.id ? null : collection.id);
              }}
              className="p-2 text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-all"
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            <ActionMenu
              isOpen={activeDropdown === collection.id}
              onClose={() => setActiveDropdown(null)}
              position={dropdownPosition}
              items={[
                { label: t('actions.edit'), href: `/products/collections/edit/${collection.id}` },
                { label: t('actions.duplicate') || "Duplicate", onClick: () => router.push(`/products/collections/create?duplicateFrom=${collection.id}`) },
                { label: t('actions.archive') || "Archive", onClick: () => { setSelectedItem(collection); setIsArchiveModalOpen(true); } },
                { label: t('actions.delete') || "Delete", onClick: () => { setSelectedItem(collection); setIsDeleteModalOpen(true); }, variant: 'destructive' }
              ]}
            />
          </div>
        </div>
      );
      return null;
    }
  }));

  const paginatedCollections = collections.slice((pageNumber - 1) * pageSize, pageNumber * pageSize);

  return (
    <LiveModeGuard>
      <div className="space-y-8 pb-20 pt-6  max-w-8xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div className="space-y-1">
            <h1 className="text-xl  text-zinc-900 dark:text-zinc-200 tracking-tight">{t('title.list')}</h1>
            <p className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 ">{t('subtitle')}</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex flex-1 items-center gap-3">
            <DataTableViewOptions
              columns={INITIAL_COLUMNS_CONFIG}
              visibleColumns={tableState.visibleColumns}
              onToggleVisibility={tableState.toggleVisibility}
              isOpen={isEditColumnsOpen}
              onToggleOpen={() => setIsEditColumnsOpen(!isEditColumnsOpen)}
              onClose={() => setIsEditColumnsOpen(false)}
              bt={(key) => (key.startsWith('table.') || key.startsWith('actions.')) ? t(key) : key}
              align="left"
            />
          </div>
          <Link
            href="/products/collections/create"
            className="inline-flex font-semibold items-center justify-center px-3 py-2 bg-[#111] dark:bg-zinc-50 hover:bg-zinc-800 dark:hover:bg-zinc-200 text-zinc-200 dark:text-black rounded-lg transition-all active:scale-95 w-full sm:w-auto"
          >
            {t('actions.create')}
          </Link>
        </div>

        <PaginatedDataTable
          data={paginatedCollections}
          columns={columns}
          tableState={tableState}
          emptyText={t('empty')}
          emptyIcon={<Layers className="w-6 h-6 opacity-80" />}
          getKey={(c) => c.id}
          bt={(label: string) => {
            if (label === 'actions.archive') return tProd('listPage.actions.archive').split(' ')[0];
            return label.startsWith('table.') ? t(label) : label;
          }}
          pagination={{
            pageSize,
            setPageSize,
            pageNumber,
            setPageNumber,
            totalCount: collections.length
          }}
        />

        <div className="flex justify-end">
          <Link
            href="/products/collections/archived"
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
          title={t('actions.archive') + " " + (selectedItem?.name || tRoot('common.collection'))}
          description={t('messages.confirmArchive')}
          confirmText={t('messages.archiveCollection')}
          isDestructive={true}
          isLoading={isActionLoading}
        />

        <ConfirmModal
          isOpen={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          onConfirm={handleDelete}
          title={t('actions.delete') + " " + (selectedItem?.name || tRoot('common.collection'))}
          description={t('messages.confirmDelete')}
          confirmText={t('actions.delete')}
          isDestructive={true}
          isLoading={isActionLoading}
        />

        <ShareLinkModal
          isOpen={isShareModalOpen}
          onClose={() => setIsShareModalOpen(false)}
          item={selectedItem}
          locale={locale}
          type="collection"
          t={tRoot}
        />
      </div>
    </LiveModeGuard>
  );
}
