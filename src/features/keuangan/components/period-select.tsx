import { format } from "date-fns"
import { id as localeId } from "date-fns/locale"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components"
import { monthKey } from "@/features/keuangan/api"
import { cn } from "@/lib/styles"

/*
 * Pemilih periode memakai Select biasa (tanpa tombol hapus), dipakai di
 * Page header desktop dan baris periode mobile pada layar keuangan.
 */
const monthLabel = (d: Date) => format(d, "MMMM yyyy", { locale: localeId })

function PeriodSelect({
  month,
  months,
  onChange,
  className,
  placeholder = "Pilih periode",
  showLabel = false,
  label = "Periode",
}: {
  month: Date
  months: Date[]
  onChange: (key: string) => void
  className?: string
  placeholder?: string
  /* Label "Periode" hanya tampil di desktop (Page header) */
  showLabel?: boolean
  label?: string
}) {
  const items = months.map((m) => ({
    value: monthKey(m),
    label: monthLabel(m),
  }))

  const select = (
    <Select
      items={items}
      value={monthKey(month)}
      onValueChange={(value) => onChange(value as string)}
    >
      <SelectTrigger
        size="sm"
        aria-label="Periode"
        className="w-auto min-w-36"
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent size="sm" align="end">
        {months.map((m) => (
          <SelectItem key={monthKey(m)} value={monthKey(m)}>
            {monthLabel(m)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )

  if (!showLabel) {
    return <div className={cn("contents", className)}>{select}</div>
  }

  return (
    <div className={cn("flex items-center gap-ns-s", className)}>
      <span className="hidden text-subtitle text-grayscale-text-body whitespace-nowrap lg:inline">
        {label}
      </span>
      {select}
    </div>
  )
}

export { PeriodSelect }
