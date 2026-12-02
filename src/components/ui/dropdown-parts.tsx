import * as React from "react"
import { SearchIcon, XIcon } from "lucide-react"

import { cn } from "@/lib/styles"

export type { DropdownOption } from "@/components/ui/dropdown-utils"

/*
 * Bagian bersama Dropdown & Select sheet · Figma PINTARA → Components →
 * 02 · Form Controls → Dropdown (sub-komponen .Dropdown search, .Dropdown
 * group label, .Dropdown empty).
 */

/* Huruf yang cocok ditebalkan ("Searchable": Ai·syah Putri) */
export function HighlightMatch({ text, query }: { text: string; query: string }) {
  const q = query.trim()
  const i = q ? text.toLowerCase().indexOf(q.toLowerCase()) : -1
  if (i < 0) return <>{text}</>
  return (
    <span>
      {text.slice(0, i)}
      <b className="font-bold">{text.slice(i, i + q.length)}</b>
      {text.slice(i + q.length)}
    </span>
  )
}

/*
 * .Dropdown search · tinggi 40 (popover) / 44 (sheet), px 12, gap 8, radius 8,
 * latar Grayscale/Surface/subtitle; fokus → border Primary/Border/default.
 * Tombol X mengosongkan kolom.
 */
export function DropdownSearch({
  className,
  value,
  onValueChange,
  inputRender,
  ...props
}: Omit<React.ComponentProps<"input">, "value" | "onChange"> & {
  value: string
  onValueChange: (value: string) => void
  /* Ganti elemen <input>, mis. <Combobox.Input /> */
  inputRender?: React.ReactElement<React.ComponentProps<"input">>
}) {
  const inputProps: React.ComponentProps<"input"> = {
    type: "text",
    autoComplete: "off",
    ...props,
    value,
    onChange: (e) => onValueChange(e.target.value),
    className:
      "h-full min-w-0 flex-1 bg-transparent text-subtitle text-grayscale-text-title outline-none placeholder:text-grayscale-text-subtitle",
  }
  return (
    <div
      data-slot="dropdown-search"
      className={cn(
        "flex h-10 shrink-0 items-center gap-ns-s rounded-(--comp-radius-sm) border border-transparent bg-grayscale-surface-subtitle px-ns-m focus-within:border-primary-border-default",
        className
      )}
    >
      <SearchIcon aria-hidden="true" className="size-4.5 shrink-0 text-grayscale-text-subtitle" />
      {inputRender ? React.cloneElement(inputRender, inputProps) : <input {...inputProps} />}
      {value && (
        <button
          type="button"
          aria-label="Kosongkan pencarian"
          className="-mr-ns-2xs flex size-7 shrink-0 items-center justify-center rounded-sm text-grayscale-text-body outline-none focus-visible:ring-2 focus-visible:ring-primary-border-lighter"
          onClick={() => onValueChange("")}
        >
          <XIcon aria-hidden="true" className="size-4.5" />
        </button>
      )}
    </div>
  )
}

/* .Dropdown group label · pt 10 pb 4 px 12, Caption/Bold, Grayscale/Text/subtitle, sticky */
export const dropdownGroupLabelClass =
  "sticky top-0 z-10 bg-grayscale-surface-default px-ns-m pt-2.5 pb-ns-2xs text-caption leading-normal font-bold tracking-[0.06em] text-grayscale-text-subtitle"

/* Jumlah hasil "3 hasil dari 32 siswa" · pt 4 pb 2 px 12 */
export function DropdownResultCount({
  shown,
  total,
  noun,
}: {
  shown: number
  total: number
  noun?: string
}) {
  return (
    <p
      role="status"
      className="shrink-0 px-ns-m pt-ns-2xs pb-0.5 text-caption leading-normal text-grayscale-text-subtitle"
    >
      {shown} hasil dari {total}
      {noun ? ` ${noun}` : ""}
    </p>
  )
}

/* .Dropdown empty · px 16 py 20 gap 8: ikon cari di lingkaran 40, judul, saran */
export function DropdownEmpty({
  query,
  description = "Periksa ejaan atau gunakan kata kunci lain.",
  className,
}: {
  query: string
  description?: string
  className?: string
}) {
  return (
    <div
      data-slot="dropdown-empty"
      className={cn("flex flex-col items-center gap-ns-s px-ns-l py-ns-xl text-center leading-normal", className)}
    >
      <span className="flex size-10 items-center justify-center rounded-full bg-grayscale-surface-subtitle">
        <SearchIcon aria-hidden="true" className="size-5 text-grayscale-text-body" />
      </span>
      <p className="text-subtitle font-bold text-grayscale-text-title">
        Tidak ada hasil untuk “{query.trim()}”
      </p>
      <p className="text-caption text-grayscale-text-subtitle">{description}</p>
    </div>
  )
}

/*
 * .Dropdown item (Medium) untuk list buatan sendiri (Select sheet):
 * min-h 48, px 20, py 12, gap 8, radius 12, teks 13; selected →
 * Primary/Surface/subtitle + teks Primary/Text/primary + centang 24.
 */
export const dropdownItemClass =
  "relative flex min-h-12 w-full cursor-default items-center gap-(--comp-gap-md) rounded-(--comp-radius-md) px-(--comp-px-md) py-(--comp-py-md) text-left text-subtitle font-normal text-grayscale-text-body outline-none select-none [&_svg]:size-(--comp-icon-md) [&_svg]:shrink-0 not-aria-selected:hover:bg-grayscale-surface-subtitle focus-visible:ring-2 focus-visible:ring-primary-border-lighter focus-visible:ring-inset aria-selected:bg-primary-surface-subtitle aria-selected:text-primary-text-primary disabled:pointer-events-none disabled:bg-grayscale-surface-disabled"
