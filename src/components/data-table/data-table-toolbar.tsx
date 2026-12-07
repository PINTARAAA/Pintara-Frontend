"use client"

import * as React from "react"
import { FunnelIcon, PlusIcon, SearchIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { filterButtonClass } from "@/components/ui/filter-button"
import { cn } from "@/lib/styles"
import {
  countActiveFilters,
  type FilterFieldDef,
  type FilterValues,
} from "./data-table-filter"
import { DataTableFilterSheet } from "./data-table-filter-sheet"

/* Kolom cari: kata kunci diterapkan 300 ms setelah berhenti mengetik */
function SearchField({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (value: string) => void
}) {
  const [draft, setDraft] = React.useState(value)

  /* Ikuti perubahan dari luar (mis. tombol reset) */
  const [synced, setSynced] = React.useState(value)
  if (value !== synced) {
    setSynced(value)
    setDraft(value)
  }

  React.useEffect(() => {
    if (draft === value) return
    const timer = window.setTimeout(() => onChange(draft), 300)
    return () => window.clearTimeout(timer)
  }, [draft, value, onChange])

  return (
    <div className="relative min-w-0 flex-1 lg:max-w-sm">
      <Input
        type="search"
        size="sm"
        aria-label={label}
        placeholder={label}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        className="pr-12"
      />
      <SearchIcon
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-ns-l size-5 -translate-y-1/2 text-grayscale-text-body"
      />
    </div>
  )
}

function DataTableToolbar({
  searchValue,
  onSearchChange,
  searchPlaceholder = "Cari…",
  filters,
  filterValues,
  onFilterChange,
  filterTitle = "Filter",
  onAdd,
  addLabel = "Tambah",
}: {
  searchValue?: string
  onSearchChange?: (value: string) => void
  searchPlaceholder?: string
  filters?: FilterFieldDef[]
  filterValues?: FilterValues
  onFilterChange?: (values: FilterValues) => void
  filterTitle?: string
  onAdd?: () => void
  addLabel?: string
}) {
  const [filterOpen, setFilterOpen] = React.useState(false)
  const [filterDraft, setFilterDraft] = React.useState<FilterValues>({})

  const activeCount = filters
    ? countActiveFilters(filters, filterValues ?? {})
    : 0

  const hasFilter = Boolean(filters && filters.length > 0 && onFilterChange)
  const hasActions = hasFilter || onAdd

  return (
    <div className="flex flex-wrap items-center gap-ns-m py-ns-l">
      {onSearchChange && (
        <SearchField
          label={searchPlaceholder}
          value={searchValue ?? ""}
          onChange={onSearchChange}
        />
      )}

      {hasActions && (
        <div className="ml-auto flex shrink-0 items-center gap-ns-m">
          {hasFilter && (
            <>
              <button
                type="button"
                aria-label={
                  activeCount > 0 ? `Filter, ${activeCount} aktif` : "Filter"
                }
                aria-haspopup="dialog"
                onClick={() => {
                  setFilterDraft(filterValues ?? {})
                  setFilterOpen(true)
                }}
                className={cn(
                  filterButtonClass,
                  "w-9 justify-center p-0 lg:w-auto lg:px-ns-m lg:pr-2.5 lg:pl-ns-m",
                  activeCount > 0 &&
                    "border-primary-border-default bg-primary-surface-subtitle text-primary-text-primary"
                )}
              >
                <FunnelIcon
                  aria-hidden="true"
                  className="size-4"
                  strokeWidth={2}
                />
                <span className="hidden font-bold lg:inline">Filter</span>
                {activeCount > 0 && (
                  <span className="hidden h-4.5 min-w-4.5 items-center justify-center rounded-full bg-primary-surface-default px-1.25 text-caption font-bold text-primary-text-label lg:flex">
                    {activeCount}
                  </span>
                )}
              </button>
              <DataTableFilterSheet
                open={filterOpen}
                onOpenChange={setFilterOpen}
                filters={filters!}
                values={filterDraft}
                onApply={onFilterChange!}
                title={filterTitle}
              />
            </>
          )}
          {onAdd && (
            <Button
              size="sm"
              onClick={onAdd}
              aria-label={addLabel}
              className="w-9 px-0 lg:w-auto lg:px-(--comp-px-sm)"
            >
              <PlusIcon aria-hidden="true" />
              <span className="hidden lg:inline">{addLabel}</span>
            </Button>
          )}
        </div>
      )}
    </div>
  )
}

export { DataTableToolbar }
