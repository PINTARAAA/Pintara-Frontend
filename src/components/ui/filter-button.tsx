"use client"

import * as React from "react"
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"
import { CheckIcon, ChevronDownIcon, FunnelIcon, XIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownEmpty,
  DropdownSearch,
  HighlightMatch,
  dropdownGroupLabelClass,
} from "@/components/ui/dropdown-parts"
import { filterOptions } from "@/components/ui/dropdown-utils"
import { Link } from "@/components/ui/link"
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet"
import { DESKTOP_QUERY, useMediaQuery } from "@/hooks"
import { cn } from "@/lib/styles"

/*
 * Filter · Figma PINTARA → Components → 09 · Filter
 *
 * Filter button : Label + Value ("Semua" bila belum difilter), radius 8,
 *                 tinggi 36. Active (nilai ≠ default) = latar Primary subtle +
 *                 tombol × terpisah ("Hapus filter {Label}").
 * Filter menu   : popover desktop per filter. Single → pilih langsung
 *                 diterapkan & menutup. Multiple → checkbox, grup "Dipilih (n)"
 *                 di atas, footer Reset + Terapkan (n). Cari bila opsi >7.
 * Filter sheet  : bottom sheet mobile berisi semua filter per seksi, "Reset
 *                 semua", tombol "Tampilkan …".
 * Filter toggle : mobile, tombol "Filter" + badge jumlah filter aktif di awal
 *                 baris bila baris lebih lebar dari layar; baris digeser
 *                 horizontal dengan gradasi tepi kanan.
 *
 * Pakai <FilterBar filters={[…]} onChange={(patch) => …} />. `onChange`
 * menerima semua perubahan sekaligus ({ periode: "2026-10", siswa: "" }),
 * sehingga layar cukup sekali memperbarui URL.
 */

export type FilterOption = { value: string; label: string }

export type FilterDef = {
  id: string
  /* Nama filter, mis. "Periode" (judul menu/seksi) */
  label: string
  options: FilterOption[]
  /* Pilihan tunggal: string · pilihan ganda (multiple): string[] */
  value: string | string[]
  /* Nilai "belum difilter"; bila berbeda → Active + ×. Tanpa default:
   * filter tidak pernah Active (mis. pilihan anak) */
  defaultValue?: string | string[]
  multiple?: boolean
  /* Teks nilai di tombol, menggantikan label opsi */
  valueLabel?: string
  searchPlaceholder?: string
}

type FilterValues = Record<string, string | string[]>

const SEARCH_THRESHOLD = 7

const asArray = (v: string | string[] | undefined) =>
  v == null ? [] : Array.isArray(v) ? v : [v]

const sameValue = (a: string | string[] | undefined, b: string | string[] | undefined) => {
  const x = asArray(a)
  const y = asArray(b)
  return x.length === y.length && x.every((v) => y.includes(v))
}

const isActive = (f: FilterDef, value = f.value) =>
  f.defaultValue !== undefined && !sameValue(value, f.defaultValue)

const resetValue = (f: FilterDef) =>
  f.defaultValue ?? (f.multiple ? [] : (f.options[0]?.value ?? ""))

function displayValue(f: FilterDef) {
  if (f.valueLabel) return f.valueLabel
  const labels = asArray(f.value).map(
    (v) => f.options.find((o) => o.value === v)?.label ?? v
  )
  if (labels.length === 0) return "Semua"
  return labels.length === 1 ? labels[0] : `${labels[0]} +${labels.length - 1}`
}

/* ---------- Filter button ---------- */

/* Gaya bersama Filter button / Filter toggle / Student switcher */
export const filterButtonClass =
  "relative inline-flex h-9 shrink-0 items-center gap-ns-xs rounded-(--comp-radius-sm) border border-grayscale-border-default bg-grayscale-surface-default text-subtitle leading-normal whitespace-nowrap outline-none transition-colors hover:border-grayscale-border-darker hover:bg-grayscale-surface-subtitle focus-visible:ring-2 focus-visible:ring-primary-border-lighter data-popup-open:border-primary-border-default data-popup-open:ring-1 data-popup-open:ring-primary-border-default data-popup-open:ring-inset data-popup-open:bg-grayscale-surface-default disabled:pointer-events-none disabled:border-grayscale-border-disabled disabled:bg-grayscale-surface-disabled disabled:text-grayscale-text-disabled pointer-coarse:before:absolute pointer-coarse:before:inset-x-0 pointer-coarse:before:top-1/2 pointer-coarse:before:h-11 pointer-coarse:before:-translate-y-1/2 pointer-coarse:before:content-['']"

function FilterButton({
  filter,
  onClear,
  disabled,
  open,
  trigger,
  ref,
}: {
  filter: FilterDef
  onClear: () => void
  disabled?: boolean
  open?: boolean
  /* Elemen pemicu (Popover.Trigger di desktop, <button> di mobile) */
  trigger: React.ReactElement<React.ComponentProps<"button">>
  ref?: React.Ref<HTMLDivElement>
}) {
  const active = isActive(filter)
  const value = displayValue(filter)
  const content = (
    <>
      <span className={active ? "text-primary-text-primary" : "text-grayscale-text-subtitle group-disabled/filter:text-grayscale-text-disabled"}>
        {filter.label}
      </span>
      <span className={cn("font-bold", active ? "text-primary-text-primary" : "text-grayscale-text-title group-disabled/filter:text-grayscale-text-disabled")}>
        {value}
      </span>
      {!active && (
        <ChevronDownIcon
          aria-hidden="true"
          className={cn("size-4 text-grayscale-text-body transition-transform", open && "rotate-180")}
        />
      )}
    </>
  )

  const button = React.cloneElement(trigger, {
    disabled,
    "aria-label": `${filter.label}: ${value}`,
    className: cn(
      "group/filter",
      active
        ? "relative inline-flex h-full items-center gap-ns-xs rounded-l-(--comp-radius-sm) pl-ns-m outline-none focus-visible:ring-2 focus-visible:ring-primary-border-lighter pointer-coarse:before:absolute pointer-coarse:before:inset-x-0 pointer-coarse:before:top-1/2 pointer-coarse:before:h-11 pointer-coarse:before:-translate-y-1/2 pointer-coarse:before:content-['']"
        : cn(filterButtonClass, "pr-2.5 pl-ns-m")
    ),
    children: content,
  })

  if (!active) return <div ref={ref} className="inline-flex shrink-0">{button}</div>

  return (
    <div
      ref={ref}
      data-slot="filter-button"
      data-active=""
      className={cn(
        "inline-flex h-9 shrink-0 items-center gap-ns-xs rounded-(--comp-radius-sm) border border-primary-border-default bg-primary-surface-subtitle pr-ns-2xs text-subtitle leading-normal whitespace-nowrap",
        open && "ring-1 ring-primary-border-default ring-inset"
      )}
    >
      {button}
      <span aria-hidden="true" className="h-5 w-px bg-primary-border-lighter" />
      <button
        type="button"
        aria-label={`Hapus filter ${filter.label}`}
        onClick={onClear}
        className="relative flex size-7 items-center justify-center rounded-(--comp-radius-sm) text-primary-text-primary outline-none hover:bg-primary-surface-default/10 focus-visible:ring-2 focus-visible:ring-primary-border-lighter pointer-coarse:before:absolute pointer-coarse:before:-inset-2 pointer-coarse:before:content-['']"
      >
        <XIcon aria-hidden="true" className="size-4" strokeWidth={2} />
      </button>
    </div>
  )
}

/* ---------- Filter toggle (mobile) ---------- */

function FilterToggle({ count, onClick }: { count: number; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={count > 0 ? `Filter, ${count} aktif` : "Filter"}
      className={cn(
        filterButtonClass,
        "px-2.5 font-bold",
        count > 0
          ? "border-primary-border-default bg-primary-surface-subtitle text-primary-text-primary hover:bg-primary-surface-subtitle"
          : "text-grayscale-text-title"
      )}
    >
      <FunnelIcon aria-hidden="true" className="size-4" strokeWidth={2} />
      Filter
      {count > 0 && (
        <span className="flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-primary-surface-default px-1.25 text-caption font-bold text-primary-text-label">
          {count}
        </span>
      )}
    </button>
  )
}

/* ---------- Isi pilihan bersama (menu & sheet) ---------- */

/* .Dropdown item Small: min-h 36, px 16, py 8, radius 8, centang 20 */
const smallItemClass =
  "flex min-h-9 w-full items-center gap-ns-2xs rounded-(--comp-radius-sm) px-ns-l py-ns-s text-left text-subtitle leading-normal text-grayscale-text-body outline-none not-aria-selected:hover:bg-grayscale-surface-subtitle focus-visible:ring-2 focus-visible:ring-primary-border-lighter focus-visible:ring-inset aria-selected:bg-primary-surface-subtitle aria-selected:text-primary-text-primary"

function SingleOptions({
  filter,
  options,
  value,
  query,
  onPick,
}: {
  filter: FilterDef
  options: FilterOption[]
  value: string
  query: string
  onPick: (value: string) => void
}) {
  return (
    <div role="listbox" aria-label={filter.label} className="flex flex-col">
      {options.map((o) => {
        const selected = o.value === value
        return (
          <button
            key={o.value}
            type="button"
            role="option"
            aria-selected={selected}
            onClick={() => onPick(o.value)}
            className={smallItemClass}
          >
            <span className="min-w-0 flex-1">
              <HighlightMatch text={o.label} query={query} />
            </span>
            {selected && <CheckIcon aria-hidden="true" strokeWidth={2} className="size-5 shrink-0" />}
          </button>
        )
      })}
    </div>
  )
}

function MultipleOptions({
  options,
  value,
  query,
  onToggle,
  grouped,
  allLabel,
}: {
  options: FilterOption[]
  value: string[]
  query: string
  onToggle: (value: string) => void
  /* Grup "Dipilih (n)" di atas (Filter menu) */
  grouped?: boolean
  allLabel?: string
}) {
  const row = (o: FilterOption) => (
    <label
      key={o.value}
      className="flex h-9 cursor-pointer items-center gap-ns-2xs pl-ns-s text-subtitle leading-normal text-grayscale-text-body"
    >
      <span className="flex size-7 items-center justify-center">
        <Checkbox
          size="sm"
          checked={value.includes(o.value)}
          onCheckedChange={() => onToggle(o.value)}
        />
      </span>
      <HighlightMatch text={o.label} query={query} />
    </label>
  )
  if (!grouped || value.length === 0) return <div className="flex flex-col">{options.map(row)}</div>
  const chosen = options.filter((o) => value.includes(o.value))
  const rest = options.filter((o) => !value.includes(o.value))
  return (
    <div className="flex flex-col">
      <div role="group" aria-label={`Dipilih (${value.length})`} className="flex flex-col">
        <p className={cn(dropdownGroupLabelClass, "uppercase")}>Dipilih ({value.length})</p>
        {chosen.map(row)}
      </div>
      {rest.length > 0 && (
        <div role="group" aria-label={allLabel} className="flex flex-col">
          <p className={cn(dropdownGroupLabelClass, "uppercase")}>{allLabel}</p>
          {rest.map(row)}
        </div>
      )}
    </div>
  )
}

/* ---------- Filter menu (desktop) ---------- */

function FilterMenu({
  filter,
  onApply,
  onClose,
}: {
  filter: FilterDef
  onApply: (value: string | string[]) => void
  onClose: () => void
}) {
  const [query, setQuery] = React.useState("")
  const [draft, setDraft] = React.useState<string[]>(asArray(filter.value))
  const searchable = filter.options.length > SEARCH_THRESHOLD
  const options = filterOptions(filter.options, query)

  return (
    <div className="flex flex-col gap-ns-s pt-ns-m">
      <p className="px-ns-m text-subtitle leading-normal font-bold text-grayscale-text-title">
        {filter.label}
      </p>
      {searchable && (
        <div className="px-ns-s">
          <DropdownSearch
            value={query}
            onValueChange={setQuery}
            autoFocus
            placeholder={filter.searchPlaceholder ?? `Cari ${filter.label.toLowerCase()}…`}
            aria-label={`Cari ${filter.label.toLowerCase()}`}
          />
        </div>
      )}
      {/* List maks ±7 baris (36px) lalu scroll */}
      <div className={cn("max-h-63 overflow-y-auto px-ns-2xs", !filter.multiple && "pb-ns-2xs")}>
        {options.length === 0 ? (
          <DropdownEmpty query={query} />
        ) : filter.multiple ? (
          <MultipleOptions
            grouped
            allLabel={`Semua ${filter.label}`}
            options={options}
            value={draft}
            query={query}
            onToggle={(v) =>
              setDraft((d) => (d.includes(v) ? d.filter((x) => x !== v) : [...d, v]))
            }
          />
        ) : (
          <SingleOptions
            filter={filter}
            options={options}
            value={asArray(filter.value)[0] ?? ""}
            query={query}
            onPick={(v) => {
              onApply(v)
              onClose()
            }}
          />
        )}
      </div>
      {filter.multiple && (
        <div className="flex items-center justify-between border-t border-grayscale-border-disabled px-ns-m py-2.5">
          <Link
            size="sm"
            render={<button type="button" />}
            onClick={() => setDraft(asArray(resetValue(filter)))}
          >
            Reset
          </Link>
          <Button
            onClick={() => {
              onApply(draft)
              onClose()
            }}
          >
            Terapkan{draft.length > 0 ? ` (${draft.length})` : ""}
          </Button>
        </div>
      )}
    </div>
  )
}

function DesktopFilter({
  filter,
  onChange,
}: {
  filter: FilterDef
  onChange: (value: string | string[]) => void
}) {
  const [open, setOpen] = React.useState(false)
  const anchorRef = React.useRef<HTMLDivElement>(null)
  return (
    <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
      <FilterButton
        ref={anchorRef}
        filter={filter}
        open={open}
        onClear={() => onChange(resetValue(filter))}
        trigger={<PopoverPrimitive.Trigger />}
      />
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Positioner anchor={anchorRef} sideOffset={4} align="start" className="isolate z-50">
          <PopoverPrimitive.Popup
            data-slot="popover-content"
            className="w-72 origin-(--transform-origin) overflow-hidden rounded-(--comp-radius-sm) border border-grayscale-border-default bg-grayscale-surface-default shadow-[0_8px_24px_rgba(13,38,102,0.12)] outline-hidden duration-100 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95"
          >
            <FilterMenu filter={filter} onApply={onChange} onClose={() => setOpen(false)} />
          </PopoverPrimitive.Popup>
        </PopoverPrimitive.Positioner>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  )
}

/* ---------- Filter sheet (mobile) ---------- */

function FilterSheet({
  open,
  onOpenChange,
  title,
  filters,
  focusId,
  onApply,
  applyLabel,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  filters: FilterDef[]
  /* Seksi yang langsung ditampilkan (tap Filter button tertentu) */
  focusId: string | null
  onApply: (values: FilterValues) => void
  applyLabel: (values: FilterValues) => string
}) {
  const current = () => Object.fromEntries(filters.map((f) => [f.id, f.value]))
  const [draft, setDraft] = React.useState<FilterValues>(current)
  const [queries, setQueries] = React.useState<Record<string, string>>({})
  const bodyRef = React.useRef<HTMLDivElement>(null)
  const canReset = filters.some((f) => f.defaultValue !== undefined)

  /* Tap Filter button tertentu → langsung ke seksi filter tersebut */
  React.useEffect(() => {
    if (!open || !focusId) return
    const timer = window.setTimeout(() => {
      bodyRef.current
        ?.querySelector(`[data-filter-section="${focusId}"]`)
        ?.scrollIntoView({ block: "start" })
    }, 100)
    return () => window.clearTimeout(timer)
  }, [open, focusId])

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        if (next) {
          setDraft(current())
          setQueries({})
        }
        onOpenChange(next)
      }}
    >
      <SheetContent
        side="bottom"
        showCloseButton={false}
        initialFocus={false}
        className="max-h-[85dvh] gap-0 rounded-t-[20px] border-t-0 shadow-[0_-8px_32px_0_rgba(5,20,64,0.16)]"
      >
        <div aria-hidden="true" className="flex shrink-0 justify-center pt-ns-s pb-ns-2xs">
          <span className="h-1 w-9 rounded-[2px] bg-neutral-600" />
        </div>
        <div className="flex shrink-0 items-center px-ns-l pt-ns-2xs pb-ns-s">
          <SheetTitle className="flex-1 text-headline font-bold text-grayscale-text-title">
            {title}
          </SheetTitle>
          {canReset && (
            <Link
              size="sm"
              render={<button type="button" />}
              className="-mr-ns-2xs"
              onClick={() =>
                setDraft(Object.fromEntries(filters.map((f) => [f.id, resetValue(f)])))
              }
            >
              Reset semua
            </Link>
          )}
        </div>
        <div ref={bodyRef} className="flex min-h-0 flex-col gap-ns-xl overflow-y-auto px-ns-l pt-ns-s pb-ns-l">
          {filters.map((f) => {
            const query = queries[f.id] ?? ""
            const options = filterOptions(f.options, query)
            const value = draft[f.id]
            return (
              <section
                key={f.id}
                data-filter-section={f.id}
                aria-label={f.label}
                className="flex scroll-mt-ns-s flex-col gap-ns-2xs"
              >
                <h3 className="text-body leading-normal font-bold text-grayscale-text-title">{f.label}</h3>
                {f.options.length > SEARCH_THRESHOLD && (
                  <DropdownSearch
                    className="my-ns-2xs"
                    value={query}
                    onValueChange={(q) => setQueries((s) => ({ ...s, [f.id]: q }))}
                    placeholder={f.searchPlaceholder ?? `Cari ${f.label.toLowerCase()}…`}
                    aria-label={`Cari ${f.label.toLowerCase()}`}
                  />
                )}
                {options.length === 0 ? (
                  <DropdownEmpty query={query} />
                ) : f.multiple ? (
                  <MultipleOptions
                    options={options}
                    value={asArray(value)}
                    query={query}
                    onToggle={(v) =>
                      setDraft((d) => {
                        const list = asArray(d[f.id])
                        return {
                          ...d,
                          [f.id]: list.includes(v) ? list.filter((x) => x !== v) : [...list, v],
                        }
                      })
                    }
                  />
                ) : (
                  <SingleOptions
                    filter={f}
                    options={options}
                    value={asArray(value)[0] ?? ""}
                    query={query}
                    onPick={(v) => setDraft((d) => ({ ...d, [f.id]: v }))}
                  />
                )}
              </section>
            )
          })}
        </div>
        <div className="shrink-0 border-t border-grayscale-border-disabled px-ns-l pt-ns-m pb-ns-2xl">
          <Button
            size="lg"
            className="w-full"
            onClick={() => {
              onApply(draft)
              onOpenChange(false)
            }}
          >
            {applyLabel(draft)}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}

/* ---------- Filter bar ---------- */

function FilterBar({
  filters,
  onChange,
  sheetTitle = "Filter",
  applyLabel = () => "Tampilkan hasil",
  showClearAll = true,
  className,
}: {
  filters: FilterDef[]
  /* Perubahan nilai: { [id]: value } — bisa beberapa filter sekaligus */
  onChange: (patch: FilterValues) => void
  /* Judul Filter sheet (mobile), mis. "Filter riwayat" */
  sheetTitle?: string
  /* Label tombol Filter sheet berdasarkan pilihan sementara, mis.
   * (v) => `Tampilkan ${hitung(v)} sesi` */
  applyLabel?: (values: FilterValues) => string
  /* Desktop: "Hapus semua" saat ada filter aktif (≥2 filter) */
  showClearAll?: boolean
  className?: string
}) {
  const isDesktop = useMediaQuery(DESKTOP_QUERY)
  const [sheetOpen, setSheetOpen] = React.useState(false)
  const [focusId, setFocusId] = React.useState<string | null>(null)
  const rowRef = React.useRef<HTMLDivElement>(null)
  const [overflow, setOverflow] = React.useState(false)
  const activeCount = filters.filter((f) => isActive(f)).length

  const clearAll = () =>
    onChange(
      Object.fromEntries(filters.filter((f) => isActive(f)).map((f) => [f.id, resetValue(f)]))
    )

  /* Mobile: Filter toggle hanya bila baris filter lebih lebar dari layar */
  React.useEffect(() => {
    const row = rowRef.current
    if (isDesktop || !row) return
    const check = () => setOverflow(row.scrollWidth > row.clientWidth + 1)
    check()
    const observer = new ResizeObserver(check)
    observer.observe(row)
    return () => observer.disconnect()
  }, [isDesktop, filters.length])

  if (isDesktop) {
    return (
      <div data-slot="filter-bar" className={cn("flex flex-wrap items-center gap-ns-s", className)}>
        {filters.map((f) => (
          <DesktopFilter key={f.id} filter={f} onChange={(v) => onChange({ [f.id]: v })} />
        ))}
        {showClearAll && filters.length > 1 && activeCount > 0 && (
          <Link size="sm" render={<button type="button" />} onClick={clearAll}>
            Hapus semua
          </Link>
        )}
      </div>
    )
  }

  const openSheet = (id: string | null) => {
    setFocusId(id)
    setSheetOpen(true)
  }

  return (
    <div data-slot="filter-bar" className={cn("relative -mx-(--gutter,0px) flex min-w-0", className)}>
      <div
        ref={rowRef}
        className="flex min-w-0 flex-1 items-center gap-ns-s overflow-x-auto px-(--gutter,0px) py-1 [scrollbar-width:none]"
      >
        {overflow && filters.length > 1 && (
          <FilterToggle count={activeCount} onClick={() => openSheet(null)} />
        )}
        {filters.map((f) => (
          <FilterButton
            key={f.id}
            filter={f}
            onClear={() => onChange({ [f.id]: resetValue(f) })}
            trigger={<button type="button" aria-haspopup="dialog" onClick={() => openSheet(f.id)} />}
          />
        ))}
      </div>
      {overflow && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-linear-to-l from-grayscale-surface-default to-transparent"
        />
      )}
      <FilterSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        title={sheetTitle}
        filters={filters}
        focusId={focusId}
        onApply={(values) => {
          const patch = Object.fromEntries(
            Object.entries(values).filter(
              ([id, v]) => !sameValue(v, filters.find((f) => f.id === id)?.value)
            )
          )
          if (Object.keys(patch).length > 0) onChange(patch)
        }}
        applyLabel={applyLabel}
      />
    </div>
  )
}

export { FilterBar, FilterButton, FilterToggle }
