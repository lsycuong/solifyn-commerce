import { AnimatePresence, motion } from "framer-motion";
import {
  MoreHorizontal, ArrowUp, ArrowDown, XCircle, Pin,
  ArrowLeft, ArrowRight, RefreshCw, BookOpen
} from "lucide-react";
import type { useDataTable } from "./useDataTable";
import { DataTableSkeleton } from "./DataTableSkeleton";
import React, { useState } from 'react';
import { useTranslations } from "next-intl";

export interface ColumnDef<T> {
  id: string;
  label: string; // Translation key
  align?: 'left' | 'center' | 'right';
  hideMenu?: boolean;
  renderCell: (row: T, isPinned: boolean) => React.ReactNode;
  className?: string;
}

export interface DataTableProps<T> {
  data: T[];
  columns: ColumnDef<T>[];
  tableState: ReturnType<typeof useDataTable>;
  loading?: boolean;
  loadingText?: React.ReactNode;
  emptyIcon?: React.ReactNode;
  emptyText?: React.ReactNode;
  onRowClick?: (row: T) => void;
  getKey?: (row: T) => string;
  bt?: (key: string) => string;
  minWidth?: string;
}

export function DataTable<T>({
  data,
  columns,
  tableState,
  loading = false,
  loadingText = "Loading...",
  emptyIcon = <BookOpen className="w-8 h-8 text-zinc-300 dark:text-zinc-600" />,
  emptyText = "No data found",
  onRowClick,
  getKey = (row: any) => row.id || row.payment_id || row.refund_id || Math.random().toString(),
  bt = (key: string) => key,
  minWidth
}: DataTableProps<T>) {
  const t = useTranslations('DataTable');
  const [menuPosition, setMenuPosition] = useState<{ top?: number; bottom?: number; left: number } | null>(null);
  const {
    columnOrder,
    pinnedColumns,
    openColumnMenu,
    setOpenColumnMenu,
    setSortConfig,
    togglePin,
    moveColumn,
    columnWidths,
    setColumnWidth,
  } = tableState;

  const [resizing, setResizing] = useState<string | null>(null);

  const handleResizeStart = (e: React.MouseEvent, colId: string) => {
    e.preventDefault();
    e.stopPropagation();

    const startX = e.pageX;
    const headerElement = (e.currentTarget as HTMLElement).parentElement;
    const startWidth = headerElement?.getBoundingClientRect().width || 0;

    setResizing(colId);

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const delta = moveEvent.pageX - startX;
      setColumnWidth(colId, startWidth + delta);
    };

    const handleMouseUp = () => {
      setResizing(null);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  return (
    <div className="border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-visible">
      <div className="overflow-x-auto overflow-y-visible">
        <table className={`w-full ${minWidth || 'min-w-[800px]'} border-collapse`}>
          <thead>
            <tr className="border-b border-zinc-200 dark:border-zinc-800">
              {columnOrder.map((colId, index) => {
                const col = columns.find(c => c.id === colId);
                if (!col) return null;
                const isPinned = !!pinnedColumns[col.id];

                return (
                  <th
                    key={col.id}
                    style={{ width: columnWidths[col.id] ? `${columnWidths[col.id]}px` : undefined, minWidth: columnWidths[col.id] ? `${columnWidths[col.id]}px` : undefined }}
                    className={`px-3 py-3 text-${col.align || 'left'}  transition-colors relative group/th
                      ${isPinned ? 'bg-blue-50/50 dark:bg-blue-500/[0.04] text-blue-600 dark:text-blue-400' : 'bg-zinc-200/40 dark:bg-zinc-200/[0.05] text-zinc-650 dark:text-zinc-300 dark:text-zinc-400'}
                      ${index === 0 ? 'rounded-tl-xl' : ''}
                      ${index === columnOrder.length - 1 ? 'rounded-tr-xl' : ''}
                      ${index < columnOrder.length - 1 ? 'border-r border-zinc-200 dark:border-white/10' : ''}
                      ${col.className || ''}`}
                  >
                    <div className={`flex items-center justify-between gap-2 overflow-visible ${col.align === 'right' ? 'flex-row-reverse' : ''}`}>
                      <span className={`truncate font-normal ${isPinned ? '' : ''}`}>{col.label ? bt(col.label) : ''}</span>

                      <div className="flex items-center gap-1 shrink-0 relative">
                        {isPinned && (
                          <button
                            onClick={(e) => { e.stopPropagation(); togglePin(col.id, null); }}
                            className="hover:bg-blue-100 dark:hover:bg-blue-500/20 text-blue-500 rounded-md transition-all"
                            title={t('unpin')}
                          >
                            <XCircle className="w-5 h-5" />
                          </button>
                        )}

                        {!col.hideMenu && (
                          <div className="relative">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                const rect = e.currentTarget.getBoundingClientRect();
                                const menuHeight = 250; // Expected max height of the column menu
                                const fitsBelow = rect.bottom + menuHeight + 8 < window.innerHeight;

                                if (fitsBelow) {
                                  setMenuPosition({
                                    top: rect.bottom + 8,
                                    left: rect.right,
                                  });
                                } else {
                                  setMenuPosition({
                                    bottom: window.innerHeight - rect.top + 8,
                                    left: rect.right,
                                  });
                                }
                                setOpenColumnMenu(openColumnMenu === col.id ? null : col.id);
                              }}
                              className={`p-1 rounded-md transition-all hover:bg-zinc-200 dark:hover:bg-white/10 ${openColumnMenu === col.id ? 'ring-2 ring-zinc-500/20' : ''}`}
                            >
                              <MoreHorizontal className={`w-3.5 h-3.5 ${isPinned ? 'text-blue-500' : 'text-zinc-400'}`} />
                            </button>

                            <AnimatePresence>
                              {openColumnMenu === col.id && (
                                <>
                                  <div className="fixed inset-0 z-[100]" onClick={() => setOpenColumnMenu(null)} />
                                  <motion.div
                                    initial={{ opacity: 0, scale: 0.95, y: menuPosition?.bottom !== undefined ? 10 : -10 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95, y: menuPosition?.bottom !== undefined ? 10 : -10 }}
                                    style={{
                                      position: 'fixed',
                                      top: menuPosition?.top,
                                      bottom: menuPosition?.bottom,
                                      left: (menuPosition?.left || 0) - 192, // w-48 is 192px
                                    }}
                                    className="w-48 bg-white dark:bg-[#0d0d0d] border border-zinc-200 dark:border-white/10 rounded-md  z-[110] p-1.5 overflow-hidden text-left"
                                  >
                                    <div className="space-y-0.5">
                                      {[
                                        { label: t('asc'), icon: ArrowUp, onClick: () => { setSortConfig({ key: col.id, direction: 'asc' }); setOpenColumnMenu(null); } },
                                        { label: t('desc'), icon: ArrowDown, onClick: () => { setSortConfig({ key: col.id, direction: 'desc' }); setOpenColumnMenu(null); } },
                                        { type: 'divider' },
                                        ...(isPinned ? [
                                          { label: t('unpin'), icon: XCircle, onClick: () => { togglePin(col.id, null); setOpenColumnMenu(null); }, className: 'text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10' }
                                        ] : [
                                          { label: t('pinLeft'), icon: Pin, onClick: () => { togglePin(col.id, 'left'); setOpenColumnMenu(null); }, iconClassName: '-rotate-45' },
                                          { label: t('pinRight'), icon: Pin, onClick: () => { togglePin(col.id, 'right'); setOpenColumnMenu(null); }, iconClassName: 'rotate-45' }
                                        ]),
                                        { type: 'divider' },
                                        { label: t('moveLeft'), icon: ArrowLeft, onClick: () => { moveColumn(col.id, 'left'); setOpenColumnMenu(null); } },
                                        { label: t('moveRight'), icon: ArrowRight, onClick: () => { moveColumn(col.id, 'right'); setOpenColumnMenu(null); } },
                                      ].map((item, index) => {
                                        if (item.type === 'divider') {
                                          return <div key={`divider-${index}`} className="my-1 border-t border-zinc-100 dark:border-zinc-800" />;
                                        }
                                        const Icon = item.icon!;
                                        return (
                                          <button
                                            key={`item-${index}`}
                                            onClick={item.onClick}
                                            className={`w-full px-3 py-2 rounded-md transition-colors ${item.className || 'text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-white/5'}`}
                                          >
                                            <span className=" font-normal flex items-center gap-3">
                                              <Icon className={`w-4 h-4 shrink-0 ${item.iconClassName || ''}`} />
                                              <span className="truncate">{item.label}</span>
                                            </span>
                                          </button>
                                        );
                                      })}
                                    </div>
                                  </motion.div>
                                </>
                              )}
                            </AnimatePresence>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Resizer Handle */}
                    <div
                      onMouseDown={(e) => handleResizeStart(e, col.id)}
                      className={`absolute right-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-blue-500/50 transition-colors z-20 
                        ${resizing === col.id ? 'bg-blue-500 w-1' : 'opacity-0 group-hover/th:opacity-100'}`}
                    />
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-300 dark:divide-white/10">
            <AnimatePresence mode="popLayout">
              {loading ? (
                <DataTableSkeleton columnCount={columnOrder.length} />
              ) : data.length === 0 ? (
                <tr className="h-64">
                  <td colSpan={columnOrder.length} className="text-center p-12">
                    <div className="flex flex-col items-center gap-3">
                      <div className="flex items-center justify-center text-zinc-400">
                        {emptyIcon}
                      </div>
                      <div className="text-zinc-600 dark:text-zinc-300 tracking-widest">{emptyText}</div>
                    </div>
                  </td>
                </tr>
              ) : (
                data.map((row, i) => (
                  <motion.tr
                    key={getKey(row)}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.03 }}
                    onClick={() => onRowClick && onRowClick(row)}
                    className="group hover:bg-zinc-50/50 dark:hover:bg-white/[0.02] transition-colors cursor-pointer"
                  >
                    {columnOrder.map((colId) => {
                      const col = columns.find(c => c.id === colId);
                      if (!col) return null;
                      const isPinned = !!pinnedColumns[colId];
                      const cellClass = `px-5 py-2.5 transition-colors ${isPinned ? 'bg-blue-50/20 dark:bg-blue-500/[0.02]' : ''} ${col.className || ''}`;

                      return (
                        <td
                          key={col.id}
                          style={{ width: columnWidths[col.id] ? `${columnWidths[col.id]}px` : undefined, minWidth: columnWidths[col.id] ? `${columnWidths[col.id]}px` : undefined }}
                          className={cellClass}
                        >
                          {col.renderCell(row, isPinned)}
                        </td>
                      );
                    })}
                  </motion.tr>
                ))
              )}
            </AnimatePresence>
          </tbody>
        </table>
      </div>
    </div>
  );
}
