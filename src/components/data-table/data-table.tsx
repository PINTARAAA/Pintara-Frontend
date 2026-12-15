"use client"

import * as React from "react"
import {
  functionalUpdate,
  useTable,
  type ColumnDef,
  type PaginationState,
  type RowData,
  type RowSelectionState,
  type SortingState,
} from "@tanstack/react-table"

import { Checkbox } from "@/components/ui/checkbox"
import { DataState } from "@/components/ui/data-state"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useControllableState } from "@/hooks/state/use-controllable-state"
import { cn } from "@/lib/styles"
import {
  dataTableFeatures,
  type DataTableFeatures,
} from "./data-table-features"
import { DataTablePagination } from "./data-table-pagination"
import type { FilterFieldDef, FilterValues } from "./data-table-filter"
import { DataTableToolbar } from "./data-table-toolbar"

type DataTableProps<TData extends RowData> = {
  columns: ColumnDef<DataTableFeatures, TData>[]
  data: TData[]
  getRowId?: (row: TData, index: number) => string

  searchValue?: string
  onSearchChange?: (value: string) => void
  searchPlaceholder?: string

  filters?: FilterFieldDef[]
  filterValues?: FilterValues
  onFilterChange?: (values: FilterValues) => void
  filterTitle?: string

  onAdd?: () => void
  addLabel?: string

  sorting?: SortingState
  onSortingChange?: (sorting: SortingState) => void
  manualSorting?: boolean

  pagination?: PaginationState
  rowCount?: number
  onPaginationChange?: (pagination: PaginationState) => void
  manualPagination?: boolean
  defaultPageSize?: number
  pageSizeOptions?: number[]
  itemLabel?: string

  renderListItem?: (item: TData) => React.ReactNode

  enableRowSelection?: boolean
  rowSelection?: RowSelectionState
  onRowSelectionChange?: (selection: RowSelectionState) => void

  isLoading?: boolean
  isError?: boolean
  onRetry?: () => void
  emptyTitle?: string
  emptyDescription?: string
  emptyState?: React.ReactNode
  className?: string
}

function buildSelectionColumn<TData extends RowData>(): ColumnDef<
  DataTableFeatures,
  TData
> {
  return {
    id: "select",
    enableSorting: false,
    header: ({ table }) => (
      <Checkbox
        size="sm"
        checked={table.getIsAllPageRowsSelected()}
        indeterminate={
          table.getIsSomePageRowsSelected() && !table.getIsAllPageRowsSelected()
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Pilih semua baris di halaman ini"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        size="sm"
        checked={row.getIsSelected()}
        disabled={!row.getCanSelect()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Pilih baris"
      />
    ),
  }
}

function DataTable<TData extends RowData>({
  columns,
  data,
  getRowId,
  searchValue,
  onSearchChange,
  searchPlaceholder,
  filters,
  filterValues,
  onFilterChange,
  filterTitle,
  onAdd,
  addLabel,
  sorting: sortingProp,
  onSortingChange,
  manualSorting = true,
  pagination: paginationProp,
  rowCount,
  onPaginationChange,
  manualPagination = true,
  defaultPageSize = 10,
  pageSizeOptions,
  itemLabel,
  renderListItem,
  enableRowSelection = false,
  rowSelection: rowSelectionProp,
  onRowSelectionChange,
  isLoading = false,
  isError = false,
  onRetry,
  emptyTitle,
  emptyDescription,
  emptyState,
  className,
}: DataTableProps<TData>) {
  const [sorting, setSorting] = useControllableState<SortingState>({
    value: sortingProp,
    defaultValue: [],
    onChange: onSortingChange,
  })
  const [pagination, setPagination] = useControllableState<PaginationState>({
    value: paginationProp,
    defaultValue: { pageIndex: 0, pageSize: defaultPageSize },
    onChange: onPaginationChange,
  })
  const [rowSelection, setRowSelection] =
    useControllableState<RowSelectionState>({
      value: rowSelectionProp,
      defaultValue: {},
      onChange: onRowSelectionChange,
    })

  const tableColumns = React.useMemo<ColumnDef<DataTableFeatures, TData>[]>(
    () =>
      enableRowSelection
        ? [buildSelectionColumn<TData>(), ...columns]
        : columns,
    [columns, enableRowSelection]
  )

  const table = useTable({
    features: dataTableFeatures,
    data,
    columns: tableColumns,
    getRowId,
    manualPagination,
    manualSorting,
    rowCount,
    enableRowSelection,
    state: {
      sorting,
      pagination,
      rowSelection,
    },
    onSortingChange: (updater) =>
      setSorting(functionalUpdate(updater, sorting)),
    onPaginationChange: (updater) =>
      setPagination(functionalUpdate(updater, pagination)),
    onRowSelectionChange: (updater) =>
      setRowSelection(functionalUpdate(updater, rowSelection)),
  })

  const rows = table.getRowModel().rows
  const selectedCount = Object.keys(rowSelection).length

  return (
    <div className={cn("w-full", className)}>
      {(onSearchChange || onAdd || (filters && filters.length > 0)) && (
        <DataTableToolbar
          searchValue={searchValue}
          onSearchChange={onSearchChange}
          searchPlaceholder={searchPlaceholder}
          filters={filters}
          filterValues={filterValues}
          onFilterChange={onFilterChange}
          filterTitle={filterTitle}
          onAdd={onAdd}
          addLabel={addLabel}
        />
      )}

      {isLoading ? (
        <DataState state="loading" rows={5} />
      ) : isError ? (
        <DataState
          state="error"
          action={
            onRetry ? { label: "Coba lagi", onClick: onRetry } : undefined
          }
        />
      ) : rows.length === 0 ? (
        (emptyState ?? (
          <DataState
            state="empty"
            title={emptyTitle}
            description={emptyDescription}
          />
        ))
      ) : (
        <>
          <div className={cn(renderListItem && "hidden lg:block")}>
            <Table>
              <TableHeader>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <TableHead
                        key={header.id}
                        sortDirection={
                          header.column.getCanSort()
                            ? header.column.getIsSorted()
                            : undefined
                        }
                        onSort={
                          header.column.getCanSort()
                            ? () =>
                                header.column.toggleSorting(
                                  header.column.getIsSorted() === "asc"
                                )
                            : undefined
                        }
                      >
                        {header.isPlaceholder ? null : (
                          <table.FlexRender header={header} />
                        )}
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {rows.map((row) => (
                  <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() ? "selected" : undefined}
                  >
                    {row.getAllCells().map((cell) => (
                      <TableCell key={cell.id}>
                        <table.FlexRender cell={cell} />
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {renderListItem && (
            <ul className="flex flex-col overflow-hidden rounded-(--comp-radius-md) border border-grayscale-border-default bg-grayscale-surface-default lg:hidden">
              {rows.map((row) => (
                <React.Fragment key={row.id}>
                  {renderListItem(row.original)}
                </React.Fragment>
              ))}
            </ul>
          )}
        </>
      )}

      {!isLoading && !isError && rows.length > 0 && (
        <div className="flex flex-col gap-ns-m sm:flex-row sm:items-center sm:justify-between">
          {enableRowSelection && (
            <p className="text-caption leading-normal text-grayscale-text-caption">
              {selectedCount} baris dipilih
            </p>
          )}
          <DataTablePagination
            table={table}
            itemLabel={itemLabel}
            pageSizeOptions={pageSizeOptions}
            className="w-full"
          />
        </div>
      )}
    </div>
  )
}

export { DataTable, type DataTableProps }
