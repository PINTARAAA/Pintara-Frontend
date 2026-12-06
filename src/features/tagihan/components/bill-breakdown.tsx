import { remainingOf } from "@/features/tagihan/api"
import { formatRupiah } from "@/lib/format"
import { cn } from "@/lib/styles"
import type { Bill } from "@/types/tagihan"

const row = "flex items-start justify-between gap-ns-m leading-normal"
const label = "min-w-0 flex-1 text-caption text-grayscale-text-caption"
const value = "shrink-0 font-bold whitespace-nowrap text-grayscale-text-title"

/*
 * Rincian biaya tagihan: item per mapel (sesi × tarif), garis pemisah, total
 * dan jumlah yang sudah dibayar. Baris "Sisa tagihan" opsional: kartu
 * "Segera dibayar" sudah menampilkan sisa sebagai angka utama.
 */
function BillBreakdown({
  bill,
  showRemaining = false,
  className,
}: {
  bill: Bill
  showRemaining?: boolean
  className?: string
}) {
  return (
    <dl className={cn("flex flex-col gap-ns-m", className)}>
      {bill.items.map((item) => (
        <div key={item.subject} className={row}>
          <dt className={label}>
            {item.subject} · {item.sessions} sesi ×{" "}
            {formatRupiah(item.unitPrice)}
          </dt>
          <dd className={value}>
            {formatRupiah(item.sessions * item.unitPrice)}
          </dd>
        </div>
      ))}
      <div aria-hidden="true" className="h-px bg-grayscale-border-disabled" />
      <div className={row}>
        <dt className={label}>Total tagihan</dt>
        <dd className={value}>{formatRupiah(bill.total)}</dd>
      </div>
      <div className={row}>
        <dt className={label}>Sudah dibayar</dt>
        <dd className={value}>{formatRupiah(bill.paid)}</dd>
      </div>
      {showRemaining && (
        <div className={row}>
          <dt className="flex-1 font-bold text-grayscale-text-title">
            Sisa tagihan
          </dt>
          <dd className="shrink-0 text-body font-bold text-grayscale-text-title">
            {formatRupiah(remainingOf(bill))}
          </dd>
        </div>
      )}
    </dl>
  )
}

export { BillBreakdown }
