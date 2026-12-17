import { DataTable, DataTableProps } from "./DataTable";
import { DataTablePagination, DataTablePaginationProps } from "./DataTablePagination";

export interface PaginatedDataTableProps<T> extends DataTableProps<T> {
  pagination: DataTablePaginationProps;
}

export function PaginatedDataTable<T>({
  pagination,
  ...dataTableProps
}: PaginatedDataTableProps<T>) {
  return (
    <div className="space-y-4">
      <DataTable {...dataTableProps} />
      <DataTablePagination {...pagination} />
    </div>
  );
}
