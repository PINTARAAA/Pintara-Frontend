"use client"

import * as React from "react"
import type { DateRange } from "react-day-picker"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { DateRangePicker } from "@/components/ui/date-picker"
import { Field, FieldLabel } from "@/components/ui/field"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { cn } from "@/lib/styles"
import {
  isFilterActive,
  type FilterFieldDef,
  type FilterValue,
  type FilterValues,
} from "./data-table-filter"

/*
 * Data table filter · sheet dari kanan berisi field yang bisa difilter.
 *
 * Daftar field mengikuti apa yang didukung backend (didefinisikan layar lewat
 * prop `filters`). Nilai baru diterapkan saat "Terapkan"; "Reset" langsung
 * menerapkan semua filter kosong lalu menutup sheet; menutup sheet tanpa
 * menekan tombol membuang draft.
 */

const ALL = "__all__"

function SelectField({
  field,
  value,
  onChange,
}: {
  field: Extract<FilterFieldDef, { type?: "select" }>
  value: FilterValue | undefined
  onChange: (value: FilterValue) => void
}) {
  const current = typeof value === "string" && value !== "" ? value : ALL

  /* `items` membuat <SelectValue> menampilkan label, bukan nilai mentah */
  const items = [
    { value: ALL, label: "Semua" },
    ...field.options.map((o) => ({ value: o.value, label: o.label })),
  ]

  return (
    <Select
      items={items}
      value={current}
      onValueChange={(next) => onChange(next === ALL ? "" : String(next))}
    >
      <SelectTrigger aria-label={field.label}>
        <SelectValue placeholder={field.placeholder ?? "Semua"} />
      </SelectTrigger>
      <SelectContent>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

function MultiSelectField({
  field,
  value,
  onChange,
}: {
  field: Extract<FilterFieldDef, { type: "multiselect" }>
  value: FilterValue | undefined
  onChange: (value: FilterValue) => void
}) {
  const selected = Array.isArray(value) ? value : []
  return (
    <div
      role="group"
      aria-label={field.label}
      className="flex flex-col gap-ns-2xs"
    >
      {field.options.map((o) => (
        <label
          key={o.value}
          className="flex min-h-9 cursor-pointer items-center gap-ns-s text-subtitle text-grayscale-text-body"
        >
          <Checkbox
            size="sm"
            checked={selected.includes(o.value)}
            onCheckedChange={(checked) =>
              onChange(
                checked
                  ? [...selected, o.value]
                  : selected.filter((v) => v !== o.value)
              )
            }
          />
          {o.label}
        </label>
      ))}
    </div>
  )
}

function DateRangeField({
  field,
  value,
  onChange,
}: {
  field: Extract<FilterFieldDef, { type: "date-range" }>
  value: FilterValue | undefined
  onChange: (value: FilterValue) => void
}) {
  const range =
    value &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    !(value instanceof Date)
      ? (value as DateRange)
      : null
  return (
    <DateRangePicker
      value={range}
      onValueChange={(next) => onChange(next)}
      className="w-full"
      calendarProps={{ "aria-label": field.label }}
    />
  )
}

/* Nilai kosong bertipe benar untuk tiap field */
function emptyValues(filters: FilterFieldDef[]): FilterValues {
  return Object.fromEntries(
    filters.map((f) => [f.id, f.type === "multiselect" ? [] : ""])
  )
}

/*
 * Isi sheet (draft lokal). Di-remount lewat `key` setiap kali `values` reseed,
 * sehingga draft selalu mulai dari filter yang sedang aktif tanpa sinkronisasi
 * di effect.
 */
function FilterSheetBody({
  filters,
  values,
  onApply,
  onReset,
}: {
  filters: FilterFieldDef[]
  values: FilterValues
  onApply: (values: FilterValues) => void
  onReset: (values: FilterValues) => void
}) {
  const [draft, setDraft] = React.useState<FilterValues>(values)

  const setField = (id: string, value: FilterValue) =>
    setDraft((d) => ({ ...d, [id]: value }))

  const anyActive = filters.some((f) => isFilterActive(draft[f.id]))

  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col gap-ns-xl overflow-y-auto p-ns-l">
        {filters.map((field) => (
          <Field key={field.id}>
            <FieldLabel>{field.label}</FieldLabel>
            {field.type === "multiselect" ? (
              <MultiSelectField
                field={field}
                value={draft[field.id]}
                onChange={(v) => setField(field.id, v)}
              />
            ) : field.type === "date-range" ? (
              <DateRangeField
                field={field}
                value={draft[field.id]}
                onChange={(v) => setField(field.id, v)}
              />
            ) : (
              <SelectField
                field={field}
                value={draft[field.id]}
                onChange={(v) => setField(field.id, v)}
              />
            )}
          </Field>
        ))}
      </div>
      <SheetFooter
        className={cn(
          "flex-row gap-ns-m border-t border-grayscale-border-default"
        )}
      >
        <Button
          variant="secondary"
          className="flex-1"
          onClick={() => onReset(emptyValues(filters))}
          disabled={!anyActive}
        >
          Reset
        </Button>
        <Button className="flex-1" onClick={() => onApply(draft)}>
          Terapkan
        </Button>
      </SheetFooter>
    </>
  )
}

function DataTableFilterSheet({
  open,
  onOpenChange,
  filters,
  values,
  onApply,
  title = "Filter",
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  filters: FilterFieldDef[]
  values: FilterValues
  onApply: (values: FilterValues) => void
  title?: string
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full gap-0 data-[side=right]:sm:max-w-md"
      >
        <SheetHeader className="border-b border-grayscale-border-default pb-ns-l">
          <SheetTitle className="text-headline">{title}</SheetTitle>
        </SheetHeader>
        <FilterSheetBody
          key={open ? "open" : "closed"}
          filters={filters}
          values={values}
          onApply={(next) => {
            onApply(next)
            onOpenChange(false)
          }}
          onReset={(next) => {
            onApply(next)
            onOpenChange(false)
          }}
        />
      </SheetContent>
    </Sheet>
  )
}

export { DataTableFilterSheet }
