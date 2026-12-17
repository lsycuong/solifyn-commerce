"use client";

import { createContext, useContext, ReactNode } from "react";
import { useDataTable, DataTableState } from "@/components/ui/data-table";

export const INITIAL_COLUMNS_CONFIG = [
  { id: 'event_type', label: 'table.eventType', align: 'left' as const },
  { id: 'reference_object_id', label: 'table.referenceId', align: 'left' as const },
  { id: 'amount', label: 'table.amount', align: 'left' as const },
  { id: 'currency', label: 'table.currency', align: 'center' as const },
  { id: 'is_credit', label: 'table.type', align: 'center' as const },
  { id: 'created_at', label: 'table.date', align: 'right' as const },
];

interface BalancesTableContextType {
  tableState: DataTableState;
  columnsConfig: typeof INITIAL_COLUMNS_CONFIG;
}

const BalancesTableContext = createContext<BalancesTableContextType | null>(null);

export function BalancesTableProvider({ children }: { children: ReactNode }) {
  const tableState = useDataTable({ initialColumns: INITIAL_COLUMNS_CONFIG });

  return (
    <BalancesTableContext.Provider value={{ tableState, columnsConfig: INITIAL_COLUMNS_CONFIG }}>
      {children}
    </BalancesTableContext.Provider>
  );
}

export function useBalancesTableContext() {
  const context = useContext(BalancesTableContext);
  if (!context) {
    throw new Error("useBalancesTableContext must be used within a BalancesTableProvider");
  }
  return context;
}
