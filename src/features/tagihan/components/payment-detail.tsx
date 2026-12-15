import { format } from "date-fns"
import { id as localeId } from "date-fns/locale"
import { DownloadIcon } from "lucide-react"
import { Link } from "react-router"

import {
  AlertBanner,
  AttachmentPreview,
  Badge,
  Button,
  Card,
  StatusBadge,
} from "@/components"
import { SummaryRow } from "@/features/pendaftaran/components"
import { remainingOf, statusOf } from "@/features/tagihan/api"
import { useDownloadReceipt } from "@/features/tagihan/hooks"
import {
  PAYMENT_STATUS,
  formatPeriod,
  isFundsCapturedFailure,
} from "@/features/tagihan/lib"
import { formatRupiah } from "@/lib/format"
import type { StatusTone } from "@/lib/constants/status"
import type { Bill, Payment, PaymentResult } from "@/types/tagihan"

import { CardSection, CardSectionDivider } from "./card-section"

const formatDateTime = (date: Date) =>
  format(date, "d MMMM yyyy, HH.mm", { locale: localeId })

function PaymentDetailBody({
  result,
  actions,
}: {
  result: PaymentResult
  actions?: React.ReactNode
}) {
  return (
    <>
      {isFundsCapturedFailure(result.payment) && (
        <AlertBanner
          status="warning"
          title="Dana diterima, tagihan sudah dibayar lebih dulu"
          description={`Pembayaran ${formatRupiah(result.payment.amount)} ini tidak diterapkan ke tagihan karena tagihan sudah dibayar sebelumnya. Hubungi pengelola LBB dan sebutkan ID transaksi ${result.payment.number ?? result.payment.id} untuk pengembalian dana.`}
        />
      )}
      <Card size="compact" className="gap-ns-l">
        <PaymentHeader payment={result.payment} />
        <CardSectionDivider />
        <TransactionSection payment={result.payment} />
        <CardSectionDivider />
        <BillSection payment={result.payment} bill={result.bill} />
        {actions != null && (
          <>
            <CardSectionDivider />
            <div className="flex flex-wrap justify-end gap-ns-s">{actions}</div>
          </>
        )}
      </Card>
    </>
  )
}

function PaymentActions({
  result,
  size,
  onToggleBill,
  billOpen = false,
}: {
  result: PaymentResult
  size?: "sm"
  onToggleBill?: () => void
  billOpen?: boolean
}) {
  const receipt = useDownloadReceipt(result)
  return (
    <>
      {onToggleBill ? (
        <Button
          variant="secondary"
          size={size}
          aria-expanded={billOpen}
          onClick={onToggleBill}
        >
          {billOpen ? "Tutup Tagihan" : "Lihat Tagihan"}
        </Button>
      ) : (
        <Button
          variant="secondary"
          size={size}
          nativeButton={false}
          render={<Link to={`/wali/tagihan/${result.bill.id}`} />}
        >
          Lihat Tagihan
        </Button>
      )}
      {result.payment.status === "menunggu" && remainingOf(result.bill) > 0 && (
        <Button
          size={size}
          nativeButton={false}
          render={
            <Link
              to={`/wali/tagihan/${result.bill.id}/bayar?trx=${encodeURIComponent(result.payment.id)}`}
            />
          }
        >
          Lanjutkan Pembayaran
        </Button>
      )}
      {result.payment.status === "berhasil" && (
        <Button
          size={size}
          disabled={receipt.isPending}
          onClick={() => receipt.mutate()}
        >
          <DownloadIcon aria-hidden="true" />
          {receipt.isPending ? "Menyiapkan…" : "Unduh Kuitansi"}
        </Button>
      )}
    </>
  )
}

const PAYMENT_TONE: Record<Payment["status"], StatusTone> = {
  berhasil: "success",
  menunggu: "warning",
  gagal: "error",
  kedaluwarsa: "neutral",
}

function PaymentHeader({ payment }: { payment: Payment }) {
  return (
    <div className="flex flex-col gap-ns-2xs leading-normal">
      <div className="flex items-start justify-between gap-ns-m">
        <p className="text-h3 font-bold text-grayscale-text-title">
          {formatRupiah(payment.amount)}
        </p>
        <Badge tone={PAYMENT_TONE[payment.status]} className="shrink-0">
          {PAYMENT_STATUS[payment.status].label}
        </Badge>
      </div>
      <p className="text-caption text-grayscale-text-caption">
        {formatDateTime(payment.paidAt ?? payment.createdAt)}
      </p>
    </div>
  )
}

function TransactionSection({ payment }: { payment: Payment }) {
  return (
    <CardSection title="Rincian transaksi">
      <div className="flex flex-col gap-ns-m lg:flex-row lg:items-start lg:gap-ns-2xl">
        <dl className="flex min-w-0 flex-col gap-ns-s lg:flex-1">
          <SummaryRow label="Nomor transaksi" align="between">
            <span className="break-all">{payment.number ?? payment.id}</span>
          </SummaryRow>
          <SummaryRow label="Metode" align="between">
            {payment.method}
          </SummaryRow>
          {payment.source && (
            <SummaryRow label="Dicatat oleh" align="between">
              {payment.source === "pengelola"
                ? "Pengelola LBB"
                : "Pembayaran di aplikasi"}
            </SummaryRow>
          )}
        </dl>
        {payment.proof && (
          <div className="flex shrink-0 flex-col gap-ns-2xs">
            <p className="text-caption leading-normal text-grayscale-text-caption">
              Bukti pembayaran
            </p>
            <AttachmentPreview
              variant="thumbnail"
              thumbnailSize="large"
              name={payment.proof.name || "Bukti pembayaran"}
              src={payment.proof.url}
            />
          </div>
        )}
      </div>
    </CardSection>
  )
}

function BillSection({ payment, bill }: { payment: Payment; bill: Bill }) {
  return (
    <CardSection
      title={`Tagihan ${formatPeriod(bill.period)}`}
      description={`${bill.number}, ${payment.studentName ?? bill.studentName}`}
      aside={<StatusBadge category="pembayaran" status={statusOf(bill)} />}
    >
      <dl className="flex flex-col gap-ns-s">
        <SummaryRow label="Total tagihan" align="between">
          {formatRupiah(bill.total)}
        </SummaryRow>
        {payment.status === "berhasil" && payment.balanceAfter != null && (
          <SummaryRow label="Sisa setelah transaksi ini" align="between">
            {formatRupiah(payment.balanceAfter)}
          </SummaryRow>
        )}
        <SummaryRow label="Sisa saat ini" align="between">
          {formatRupiah(remainingOf(bill))}
        </SummaryRow>
      </dl>
    </CardSection>
  )
}

export { PaymentDetailBody, PaymentActions }
