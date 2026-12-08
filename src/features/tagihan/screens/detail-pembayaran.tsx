import { useMutation, useQuery } from "@tanstack/react-query"
import { format } from "date-fns"
import { id as localeId } from "date-fns/locale"
import { DownloadIcon } from "lucide-react"
import { Link, useNavigate, useParams } from "react-router"

import {
  AlertBanner,
  AttachmentPreview,
  Badge,
  DetailScreen,
  StatusBadge,
  Button,
  Card,
  DataState,
  toast,
} from "@/components"
import { SummaryRow } from "@/features/pendaftaran/components"
import { CardSection, CardSectionDivider } from "@/features/tagihan/components"
import {
  isNotFoundError,
  paymentResultQuery,
  remainingOf,
  statusOf,
} from "@/features/tagihan/api"
import {
  PAYMENT_STATUS,
  downloadReceipt,
  formatPeriod,
  isFundsCapturedFailure,
} from "@/features/tagihan/lib"
import { formatRupiah } from "@/lib/format"
import type { StatusTone } from "@/lib/constants/status"
import type { Bill, Payment } from "@/types/tagihan"

/*
 * W6 · Detail Pembayaran · dibuka dari baris tab "Riwayat Pembayaran".
 * Data dari GET /wali/pembayaran/:trxId ({ payment, bill }).
 *
 * Kartu ringkas (nominal, status transaksi, waktu bayar) → "Rincian
 * Transaksi" (nomor, metode, [dicatat oleh], [thumbnail bukti]) →
 * "Tagihan" (periode + badge status, invoice · siswa, total, [sisa setelah
 * transaksi], sisa saat ini). Bilah aksi: Lihat Tagihan · [Unduh Kuitansi] (hanya
 * transaksi berhasil). Kuitansi PDF dibuat di FE (lib/receipt-pdf.ts) dari
 * data layar ini, bukan dari GET /wali/pembayaran/:trxId/kuitansi.
 *
 * Field bertanda [ ] tampil bila dikirim BE (temuan #54).
 *
 * Versi padat: satu kartu (nominal + status + waktu, lalu bagian Rincian
 * transaksi dan Tagihan dipisah garis), lebar desktop default 768px. Waktu
 * hanya di kepala kartu; "Sisa setelah transaksi ini" hanya untuk transaksi
 * berhasil. Desktop: Page header (kembali "Tagihan") dengan tombol di kanan.
 */
const RIWAYAT = "/wali/tagihan?tab=riwayat"

const formatDateTime = (date: Date) =>
  format(date, "d MMMM yyyy, HH.mm", { locale: localeId })

function DetailPembayaran() {
  const { trxId = "" } = useParams()
  const navigate = useNavigate()
  const query = useQuery(paymentResultQuery(trxId))
  const result = query.data
  const receipt = useMutation({
    mutationFn: () => downloadReceipt(result!),
    onError: () =>
      toast.error("Kuitansi gagal dibuat", {
        description: "Periksa koneksi Anda, lalu coba lagi.",
        action: { label: "Coba lagi", onClick: () => receipt.mutate() },
      }),
  })

  return (
    <DetailScreen
      title="Detail Pembayaran"
      desktopHeader="page"
      backLabel="Tagihan"
      backTo={RIWAYAT}
      desktopActions="header"
      className="lg:pt-ns-3xl"
      footer={
        result && (
          <>
            <Button
              variant="secondary"
              nativeButton={false}
              render={<Link to={`/wali/tagihan/${result.bill.id}`} />}
            >
              Lihat Tagihan
            </Button>
            {result.payment.status === "menunggu" &&
              remainingOf(result.bill) > 0 && (
                <Button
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
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat pembayaran…" />
      ) : query.isError ? (
        isNotFoundError(query.error) ? (
          <DataState
            state="empty"
            title="Pembayaran tidak ditemukan"
            description="Transaksi ini mungkin sudah tidak tersedia atau tautannya keliru."
            action={{
              label: "Kembali ke Riwayat",
              onClick: () => navigate(RIWAYAT, { replace: true }),
            }}
          />
        ) : (
          <DataState
            state="error"
            title="Pembayaran gagal dimuat"
            description="Periksa koneksi Anda, lalu coba lagi."
            action={{ label: "Coba lagi", onClick: () => query.refetch() }}
          />
        )
      ) : result ? (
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
          </Card>
        </>
      ) : null}
    </DetailScreen>
  )
}

/* Warna badge status transaksi (label dari PAYMENT_STATUS) */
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
      {/* Desktop: bukti di kolom kanan, sejajar baris rincian */}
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
      description={`${bill.number} · ${payment.studentName ?? bill.studentName}`}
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

export { DetailPembayaran }
