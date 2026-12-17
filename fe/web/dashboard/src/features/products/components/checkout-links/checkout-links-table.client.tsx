"use client";

import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { Link as LinkIcon, MoreVertical } from "lucide-react";
import { useTranslations, useLocale } from "next-intl";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { FilterDropdown, FilterActions } from "@/components/ui/FilterDropdown";
import { useDataTable, PaginatedDataTable, DataTableViewOptions, ColumnDef, ActionMenu } from "@/components/ui/data-table";
import { DetailedDate } from "@/components/ui/DetailedDate";
import { ShareLinkModal } from "./share-link-modal.client";
import { Toast } from "@/components/ui/Toast";
import LiveModeGuard from "@/components/auth/LiveModeGuard";

const INITIAL_COLUMNS_CONFIG = [
  { id: 'title', label: 'table.title', align: 'left' as const },
  { id: 'id', label: 'table.id', align: 'left' as const, className: 'hidden md:table-cell' },
  { id: 'item', label: 'table.product', align: 'left' as const },
  { id: 'createdAt', label: 'table.createdAt', align: 'center' as const, className: 'hidden sm:table-cell' },
  { id: 'actions', label: 'table.actions', align: 'right' as const, hideMenu: true },
];

interface CheckoutLinksTableProps {
  initialLinks: any[];
  initialProducts: any[];
  initialCollections: any[];
}

export function CheckoutLinksTable({ initialLinks, initialProducts, initialCollections }: CheckoutLinksTableProps) {
  const [links, setLinks] = useState<any[]>(initialLinks);
  const [products] = useState<any[]>(initialProducts);
  const [collections] = useState<any[]>(initialCollections);
  const t = useTranslations('products.listPage');
  const tRoot = useTranslations();

  const locale = useLocale();
  const searchParams = useSearchParams();
  const [shareModalMode, setShareModalMode] = useState<'share' | 'manage'>('manage');

  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [filterType, setFilterType] = useState("ALL");
  const [internalFilterType, setInternalFilterType] = useState("ALL");
  const tableState = useDataTable({ initialColumns: INITIAL_COLUMNS_CONFIG, initialSort: { key: 'createdAt', direction: 'desc' } });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const shareLinkId = searchParams.get('shareLinkId');
      if (shareLinkId && links.length > 0) {
        const link = links.find((l) => l.id === shareLinkId);
        if (link) {
          setSelectedLink(link);
          setShareModalMode('share');
          setIsEditModalOpen(true);
        }
      }
    }
  }, [searchParams, links]);

  const [isEditColumnsOpen, setIsEditColumnsOpen] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedLink, setSelectedLink] = useState<any>(null);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [dropdownPosition, setDropdownPosition] = useState<{ top: number, left: number } | null>(null);
  const [toast, setToast] = useState<{ isOpen: boolean, message: string, type: 'success' | 'error' }>({
    isOpen: false,
    message: '',
    type: 'success'
  });

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ isOpen: true, message, type });
  };

  const fetchLinks = async () => {
    try {
      const data = await apiFetch("/checkout-links");
      setLinks(data || []);
    } catch (error) {
      console.error("Failed to fetch links:", error);
    }
  };

  const handleDelete = async () => {
    if (!selectedLink) return;
    setIsActionLoading(true);
    try {
      await apiFetch(`/checkout-links/${selectedLink.id}`, { method: "DELETE" });
      setLinks(links.filter((l) => l.id !== selectedLink.id));
      setIsDeleteModalOpen(false);
    } catch (error) {
      console.error("Failed to delete link:", error);
    } finally {
      setIsActionLoading(false);
      setSelectedLink(null);
    }
  };

  const handleSaveLink = async (data: any) => {
    try {
      if (selectedLink) {
        await apiFetch(`/checkout-links/${selectedLink.id}`, {
          method: "PATCH",
          body: JSON.stringify(data)
        });
      } else {
        await apiFetch("/checkout-links", {
          method: "POST",
          body: JSON.stringify(data)
        });
      }
      fetchLinks();
      setIsEditModalOpen(false);
    } catch (error) {
      console.error("Failed to save link:", error);
    }
  };

  const handleCopy = (url: string) => {
    navigator.clipboard.writeText(url);
    showToast(tRoot('messages.copiedToClipboard') || "Checkout link copied to clipboard");
  };

  const filteredLinks = useMemo(() => {
    return links.filter(link => {
      const type = link.productId ? "PRODUCT" : "COLLECTION";
      return filterType === "ALL" || type === filterType;
    });
  }, [links, filterType]);

  const paginatedLinks = useMemo(() => {
    return filteredLinks.slice((pageNumber - 1) * pageSize, pageNumber * pageSize);
  }, [filteredLinks, pageNumber, pageSize]);

  const columns: ColumnDef<any>[] = [
    {
      id: 'title',
      label: 'table.title',
      renderCell: (link) => (
        <div className="flex items-center gap-1.5  text-zinc-900 dark:text-zinc-200">
          <span>{link.title || tRoot('common.untitled')}</span>
        </div>
      )
    },
    {
      id: 'id',
      label: 'table.id',
      className: 'hidden md:table-cell',
      renderCell: (link) => (
        <div className="flex items-center gap-1.5  text-[13px] text-zinc-600 dark:text-zinc-300 group/id">
          <span>{link.id}</span>
        </div>
      )
    },
    {
      id: 'item',
      label: 'table.product',
      renderCell: (link) => (
        <div className="flex items-center gap-3 text-left">
          <span className="">{link.product?.name || link.collection?.name || 'N/A'}</span>
        </div>
      )
    },
    {
      id: 'createdAt',
      label: 'table.createdAt',
      align: 'center',
      className: 'hidden sm:table-cell',
      renderCell: (link) => <DetailedDate date={link.createdAt} />
    },
    {
      id: 'actions',
      label: 'table.actions',
      align: 'right',
      hideMenu: true,
      renderCell: (link) => (
        <div className="flex items-center justify-end gap-2">
          <button
            onClick={() => {
              const url = `${window.location.origin}/checkout?id=${link.id}`;
              handleCopy(url);
            }}
            className="p-1.5 rounded-md text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all"
          >
            <LinkIcon className="w-4 h-4" />
          </button>
          <div className="relative">
            <button
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                setDropdownPosition({ top: rect.bottom, left: rect.right });
                setActiveDropdown(activeDropdown === link.id ? null : link.id);
              }}
              className="p-2 text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-md transition-all"
            >
              <MoreVertical className="w-4 h-4" />
            </button>
            <ActionMenu
              isOpen={activeDropdown === link.id}
              onClose={() => setActiveDropdown(null)}
              position={dropdownPosition}
              items={[
                { label: tRoot('CheckoutLinks.actions.edit'), onClick: () => { setSelectedLink(link); setShareModalMode('manage'); setIsEditModalOpen(true); } },
                { label: tRoot('CheckoutLinks.actions.delete'), onClick: () => { setSelectedLink(link); setIsDeleteModalOpen(true); }, variant: 'destructive' }
              ]}
            />
          </div>
        </div>
      )
    }
  ];

  return (
    <LiveModeGuard>
      <div className="p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl text-zinc-900 dark:text-zinc-200">{tRoot('CheckoutLinks.title')}</h1>
            <p className="text-zinc-600 dark:text-zinc-300 mt-1">{tRoot('CheckoutLinks.subtitle')}</p>
          </div>
        </div>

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
              align="left"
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
                  <p className="text-zinc-600 dark:text-zinc-300">{tRoot('CheckoutLinks.itemType')}</p>
                  <div className="space-y-3">
                    {[
                      { id: "ALL", label: tRoot('CheckoutLinks.allTypes') },
                      { id: "PRODUCT", label: tRoot('CheckoutLinks.product') },
                      { id: "COLLECTION", label: tRoot('CheckoutLinks.collection') },
                    ].map((s) => (
                      <label key={s.id} className="flex items-center gap-3 cursor-pointer group">
                        <div className="relative flex items-center justify-center">
                          <input
                            type="radio"
                            name="itemType"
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
            <button
              onClick={() => { setSelectedLink(null); setShareModalMode('manage'); setIsEditModalOpen(true); }}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-zinc-900 dark:bg-zinc-200 text-zinc-200 dark:text-black rounded-lg  hover:bg-zinc-800 dark:hover:bg-zinc-100 transition-colors w-full sm:w-auto text-center font-semibold"
            >
              {tRoot('CheckoutLinks.createLink')}
            </button>
          </div>
        </div>

        <PaginatedDataTable
          columns={columns}
          data={paginatedLinks}
          loading={false}
          tableState={tableState}
          getKey={(l) => l.id}
          bt={t}
          pagination={{
            pageSize,
            setPageSize,
            pageNumber,
            setPageNumber,
            totalCount: filteredLinks.length
          }}
        />

        <ConfirmModal
          isOpen={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          onConfirm={handleDelete}
          title={tRoot('CheckoutLinks.messages.deleteTitle')}
          description={tRoot('CheckoutLinks.messages.confirmDelete')}
          confirmText={tRoot('CheckoutLinks.messages.deleteConfirm')}
          isDestructive
          isLoading={isActionLoading}
        />

        <Toast isOpen={toast.isOpen} onClose={() => setToast(prev => ({ ...prev, isOpen: false }))} message={toast.message} type={toast.type} />

        <ShareLinkModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          item={selectedLink?.product || selectedLink?.collection || products[0]}
          mode={shareModalMode}
          locale={locale}
          initialData={selectedLink}
          onSave={handleSaveLink}
          products={products}
          collections={collections}
          t={tRoot}
        />
      </div>
    </LiveModeGuard>
  );
}
