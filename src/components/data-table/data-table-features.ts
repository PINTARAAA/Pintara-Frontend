import {
  columnFilteringFeature,
  createColumnHelper,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_arrIncludesSome,
  filterFn_equalsString,
  filterFn_includesString,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_datetime,
  sortFn_text,
  tableFeatures,
  type RowData,
} from "@tanstack/react-table"

/*
 * Data table · TanStack Table v9, feature-based.
 *
 * Fitur yang didaftarkan di sini ikut ter-tree-shake; yang tidak dipakai tidak
 * masuk bundel. Filter & sort built-in harus didaftarkan di `filterFns` /
 * `sortFns` agar bisa dirujuk sebagai string pada definisi kolom.
 */
export const dataTableFeatures = tableFeatures({
  columnFilteringFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  filteredRowModel: createFilteredRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  sortedRowModel: createSortedRowModel(),
  filterFns: {
    includesString: filterFn_includesString,
    equalsString: filterFn_equalsString,
    arrIncludesSome: filterFn_arrIncludesSome,
  },
  sortFns: {
    alphanumeric: sortFn_alphanumeric,
    datetime: sortFn_datetime,
    text: sortFn_text,
  },
})

/* Generic pertama untuk ColumnDef, Column, Table, Row, dan createColumnHelper */
export type DataTableFeatures = typeof dataTableFeatures

/* Helper kolom dengan fitur & tipe baris yang sudah terikat */
export const createDataTableColumnHelper = <TData extends RowData>() =>
  createColumnHelper<DataTableFeatures, TData>()
