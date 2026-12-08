import type { ReactTable, RowData } from "@tanstack/react-table"

import { PaginationBar } from "@/components/ui/pagination"
import { cn } from "@/lib/styles"
import type { DataTableFeatures } from "./data-table-features"

function DataTablePagination<TData extends RowData>({
  table,
  itemLabel = "data",
  pageSizeOptions,
  className,
}: {
  table: ReactTable<DataTableFeatures, TData>
  itemLabel?: string
  pageSizeOptions?: number[]
  className?: string
}) {
  const { pageIndex, pageSize } = table.state.pagination
  const pageCount = table.getPageCount()

  return (
    <PaginationBar
      className={cn("mt-ns-l", className)}
      page={pageIndex + 1}
      pageCount={Math.max(pageCount, 1)}
      onPageChange={(page) => table.setPageIndex(page - 1)}
      pageSize={pageSize}
      pageSizeOptions={pageSizeOptions}
      onPageSizeChange={(size) => table.setPageSize(size)}
      totalItems={table.getRowCount()}
      itemLabel={itemLabel}
    />
  )
}

export { DataTablePagination }
