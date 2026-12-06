import { useMutation, useQuery } from "@tanstack/react-query"
import { format } from "date-fns"
import { id as localeId } from "date-fns/locale"
import { DownloadIcon } from "lucide-react"
import { Link, useNavigate, useParams } from "react-router"

import {
  AlertBanner,
  Link as TextLink,
  DetailScreen,
  StatusBadge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  DataState,
  toast,
} from "@/components"
import { SummaryRow } from "@/features/pendaftaran/components"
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
import { cn } from "@/lib/styles"
import type { Bill, Payment } from "@/types/tagihan"

/*
 * W6 · Detail Pembayaran · dibuka dari baris tab "Riwayat Pembayaran".
 * Data dari GET /wali/pembayaran/:trxId ({ payment, bill }).
 *
 * Kartu ringkas (nominal, status transaksi, waktu bayar) → "Rincian
 * Transaksi" (nomor, waktu, metode, [dicatat oleh], [bukti]) → "Tagihan"
 * (periode, invoice · siswa, total, [sisa setelah transaksi], status
 * tagihan sekarang). Bilah aksi: Lihat Tagihan · [Unduh Kuitansi] (hanya
 * transaksi berhasil). Kuitansi PDF dibuat di FE (lib/receipt-pdf.ts) dari
 * data layar ini, bukan dari GET /wali/pembayaran/:trxId/kuitansi.
 *
 * Field bertanda [ ] tampil bila dikirim BE (temuan #54).
 *
 * Desktop: Page header (kembali "Tagihan") dengan tombol di kanan; kartu
 * ringkas selebar konten, lalu dua kartu berdampingan.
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
      desktopWidth="wide"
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
          <SummaryCard payment={result.payment} />
          <div className="contents lg:grid lg:grid-cols-2 lg:items-start lg:gap-ns-2xl">
            <TransactionCard payment={result.payment} />
            <BillCard payment={result.payment} bill={result.bill} />
          </div>
        </>
      ) : null}
    </DetailScreen>
  )
}

function SummaryCard({ payment }: { payment: Payment }) {
  const status = PAYMENT_STATUS[payment.status]
  return (
    <section
      aria-label="Ringkasan pembayaran"
      className="flex flex-col gap-ns-s rounded-(--comp-radius-md) border border-grayscale-border-default bg-grayscale-surface-default p-ns-l leading-normal"
    >
      <div className="flex items-start justify-between gap-ns-m">
        <p className="text-h3 font-bold text-grayscale-text-title">
          {formatRupiah(payment.amount)}
        </p>
        <span
          className={cn(
            "text-subtitle font-bold whitespace-nowrap",
            status.className
          )}
        >
          {status.label}
        </span>
      </div>
      <p className="text-caption text-grayscale-text-caption">
        {formatDateTime(payment.paidAt ?? payment.createdAt)}
      </p>
    </section>
  )
}

function TransactionCard({ payment }: { payment: Payment }) {
  return (
    <Card size="compact">
      <CardHeader>
        <CardTitle>Rincian Transaksi</CardTitle>
      </CardHeader>
      <CardContent>
        <dl className="flex flex-col gap-ns-m">
          <SummaryRow label="Nomor transaksi" align="between">
            <span className="break-all">{payment.number ?? payment.id}</span>
          </SummaryRow>
          <SummaryRow label="Waktu" align="between">
            {formatDateTime(payment.paidAt ?? payment.createdAt)}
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
          {payment.proof && (
            <SummaryRow label="Bukti" align="between">
              <TextLink
                size="sm"
                className="break-all"
                render={
                  <a
                    href={payment.proof.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  />
                }
              >
                {payment.proof.name || "Lihat bukti"}
              </TextLink>
            </SummaryRow>
          )}
        </dl>
      </CardContent>
    </Card>
  )
}

function BillCard({ payment, bill }: { payment: Payment; bill: Bill }) {
  return (
    <Card size="compact">
      <CardHeader>
        <CardTitle>Tagihan {formatPeriod(bill.period)}</CardTitle>
        <CardDescription>
          {bill.number} · {payment.studentName ?? bill.studentName}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <dl className="flex flex-col gap-ns-m">
          <SummaryRow label="Total tagihan" align="between">
            {formatRupiah(bill.total)}
          </SummaryRow>
          {payment.balanceAfter != null && (
            <SummaryRow label="Sisa setelah transaksi ini" align="between">
              {formatRupiah(payment.balanceAfter)}
            </SummaryRow>
          )}
          <SummaryRow label="Sisa saat ini" align="between">
            {formatRupiah(remainingOf(bill))}
          </SummaryRow>
          <SummaryRow label="Status tagihan" align="between">
            <StatusBadge category="pembayaran" status={statusOf(bill)} />
          </SummaryRow>
        </dl>
      </CardContent>
    </Card>
  )
}

export { DetailPembayaran }
