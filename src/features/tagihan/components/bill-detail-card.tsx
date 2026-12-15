import type * as React from "react"

import { StatusBadge, Card, CardTitle } from "@/components"
import { remainingOf, statusOf } from "@/features/tagihan/api"
import { formatDue, formatPeriod } from "@/features/tagihan/lib"
import { formatRupiah, formatDate } from "@/lib/format"
import type { Bill } from "@/types/tagihan"

import { BillBreakdown } from "./bill-breakdown"
import { CardSection, CardSectionDivider } from "./card-section"

function BillDetailCard({
  bill,
  actions,
}: {
  bill: Bill
  actions?: React.ReactNode
}) {
  const remaining = remainingOf(bill)
  return (
    <Card size="compact" className="gap-ns-l">
      <div className="flex flex-col gap-ns-s leading-normal">
        <div className="flex items-start justify-between gap-ns-m">
          <div className="flex min-w-0 flex-col gap-ns-3xs">
            <CardTitle>Tagihan {formatPeriod(bill.period)}</CardTitle>
            <p className="text-caption text-grayscale-text-caption">
              {bill.number}, {bill.studentName}
            </p>
          </div>
          <div className="shrink-0">
            <StatusBadge category="pembayaran" status={statusOf(bill)} />
          </div>
        </div>
        <div className="flex flex-col gap-ns-3xs">
          <p className="text-h4 font-bold text-grayscale-text-title">
            {formatRupiah(remaining > 0 ? remaining : bill.total)}
          </p>
          <p className="text-caption text-grayscale-text-caption">
            {remaining > 0
              ? formatDue(bill, "long")
              : `Lunas, jatuh tempo ${formatDate(bill.dueDate)}`}
          </p>
        </div>
      </div>

      <CardSectionDivider />

      <CardSection
        title="Rincian biaya"
        description="Dihitung dari sesi yang terjadwal pada periode ini."
      >
        <BillBreakdown bill={bill} showRemaining className="gap-ns-s" />
      </CardSection>
      {actions != null && (
        <>
          <CardSectionDivider />
          <div className="flex flex-wrap justify-end gap-ns-s">{actions}</div>
        </>
      )}
    </Card>
  )
}

export { BillDetailCard }
