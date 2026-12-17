import { useState, useEffect } from "react";

export type SortDirection = 'asc' | 'desc' | null;

export interface SortConfig {
  key: string;
  direction: SortDirection;
}

export interface UseDataTableProps {
  initialColumns: { id: string; className?: string }[];
  initialSort?: SortConfig;
}

export function useDataTable({ initialColumns, initialSort = { key: 'created_at', direction: 'desc' } }: UseDataTableProps) {
  const [baseOrder, setBaseOrder] = useState<string[]>(initialColumns.map(c => c.id));
  const [pinnedColumns, setPinnedColumns] = useState<Record<string, 'left' | 'right' | null>>({});
  const [sortConfig, setSortConfig] = useState<SortConfig>(initialSort);
  const [openColumnMenu, setOpenColumnMenu] = useState<string | null>(null);
  const [visibleColumns, setVisibleColumns] = useState<string[]>(initialColumns.map(c => c.id));
  const [columnWidths, setColumnWidths] = useState<Record<string, number>>({});

  // Sync state when initialColumns change (useful for HMR or dynamic columns)
  useEffect(() => {
    const ids = initialColumns.map(c => c.id);
    setBaseOrder(ids);
    setVisibleColumns(ids);
  }, [initialColumns.map(c => c.id).join(',')]);

  const moveColumn = (id: string, direction: 'left' | 'right') => {
    const currentIndex = baseOrder.indexOf(id);
    const newIndex = direction === 'left' ? currentIndex - 1 : currentIndex + 1;
    if (newIndex < 0 || newIndex >= baseOrder.length) return;
    
    const newOrder = [...baseOrder];
    [newOrder[currentIndex], newOrder[newIndex]] = [newOrder[newIndex], newOrder[currentIndex]];
    setBaseOrder(newOrder);
  };

  const togglePin = (id: string, side: 'left' | 'right' | null) => {
    setPinnedColumns(prev => ({
      ...prev,
      [id]: prev[id] === side ? null : side
    }));
  };

  const toggleVisibility = (id: string) => {
    setVisibleColumns(prev => 
      prev.includes(id) 
        ? prev.filter(colId => colId !== id) 
        : [...prev, id]
    );
  };

  const setColumnWidth = (id: string, width: number) => {
    setColumnWidths(prev => ({
      ...prev,
      [id]: Math.max(50, width) // Minimum width of 50px
    }));
  };

  // Derive final column order: Left-pinned -> Base (minus pinned) -> Right-pinned, then FILTER by visibility
  const leftPinned = baseOrder.filter(id => pinnedColumns[id] === 'left' && visibleColumns.includes(id));
  const rightPinned = baseOrder.filter(id => pinnedColumns[id] === 'right' && visibleColumns.includes(id));
  const unpinned = baseOrder.filter(id => !pinnedColumns[id] && visibleColumns.includes(id));
  const columnOrder = [...leftPinned, ...unpinned, ...rightPinned];

  return {
    baseOrder,
    pinnedColumns,
    sortConfig,
    openColumnMenu,
    visibleColumns,
    columnWidths,
    columnOrder,
    setSortConfig,
    setOpenColumnMenu,
    moveColumn,
    togglePin,
    toggleVisibility,
    setColumnWidth,
  };
}

export type DataTableState = ReturnType<typeof useDataTable>;
