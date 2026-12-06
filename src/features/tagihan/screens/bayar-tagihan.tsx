import * as React from "react"
import { useQuery } from "@tanstack/react-query"
import { Navigate, useNavigate, useParams, useSearchParams } from "react-router"

import {
  DetailScreen,
  ResultScreen,
  StatusBadge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  DataState,
  PageHeader,
  RESULT_BUTTON_DESKTOP,
} from "@/components"
import { SummaryRow } from "@/features/pendaftaran/components"
import {
  billQuery,
  isNotFoundError,
  paymentResultQuery,
  remainingOf,
  statusOf,
} from "@/features/tagihan/api"
import { usePayBill } from "@/features/tagihan/components"
import { formatPeriod } from "@/features/tagihan/lib"
import { formatRupiah, formatDate, formatDateTime } from "@/lib/format"
import type { Bill, PaymentResult } from "@/types/tagihan"

/*
 * W6 · Pembayaran · frame "Memproses" → "Berhasil - Lunas" /
 * "Berhasil - Sebagian" / "Gagal".
 *
 * Masukan meeting: halaman konfirmasi nominal dihapus. Pembayaran penuh
 * dimulai dari tombol "Bayar Rp…" (PayButton) di kartu Segera dibayar dan
 * Detail Tagihan, lalu layar ini menampilkan hasilnya. "Coba Bayar Lagi"
 * langsung membayar ulang sisa tagihan dengan layar "Memproses" tanpa top
 * app bar.
 *
 * Desktop (≥ lg, frame "… (Desktop)"): Page header "Pembayaran" tanpa
 * tautan kembali, isi 560px di tengah, tombol hasil berukuran medium
 * berdampingan.
 *
 * Nomor transaksi disimpan di URL (?trx=…) agar hasil tetap tampil saat
 * halaman dimuat ulang. Tanpa ?trx= (mis. tautan lama ke halaman
 * konfirmasi) dan tagihan belum lunas → kembali ke Tagihan.
 */
type Stage =
  | { name: "idle" }
  | { name: "processing" }
  | { name: "result"; result: PaymentResult }

function BayarTagihan() {
  const { billId = "" } = useParams()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const query = useQuery(billQuery(billId))
  const [stage, setStage] = React.useState<Stage>({ name: "idle" })
  const pay = usePayBill(billId)

  /* Hasil transaksi dari URL; diabaikan bila bukan untuk tagihan ini */
  const trx = params.get("trx")
  const restore = useQuery({
    ...paymentResultQuery(trx ?? ""),
    enabled: !!trx && stage.name === "idle",
    retry: false,
  })
  const restored =
    stage.name === "idle" && restore.data?.payment.billId === billId
      ? restore.data
      : null
  const setTrx = (value: string) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.set("trx", value)
        return next
      },
      { replace: true }
    )

  /* Bayar ulang sisa tagihan; gagal dimulai → hasil sebelumnya tampil lagi */
  const retry = (bill: Bill) => {
    setStage({ name: "processing" })
    window.scrollTo({ top: 0 })
    pay.mutate(remainingOf(bill), {
      onSuccess: (result) => {
        setStage({ name: "result", result })
        setTrx(result.payment.id)
      },
      onError: () => setStage({ name: "idle" }),
    })
  }

  const backToBills = () => navigate("/wali/tagihan", { replace: true })

  const restoring = stage.name === "idle" && !!trx && restore.isPending

  if (stage.name === "processing" || restoring) {
    return (
      <div className="flex flex-1 flex-col bg-grayscale-surface-default">
        <PageHeader
          className="hidden px-ns-4xl pt-ns-3xl lg:flex"
          title="Pembayaran"
        />
        <main className="mx-auto flex w-full max-w-120 flex-1 flex-col items-center justify-center gap-ns-l px-ns-2xl py-ns-3xl lg:max-w-140 lg:px-0 lg:pb-ns-4xl">
          <DataState
            state="loading"
            loadingLabel="Memeriksa status pembayaran…"
            aria-live="polite"
          />
          <p className="text-center text-caption leading-normal text-grayscale-text-caption">
            Mohon tunggu, jangan tutup halaman ini. Kami sedang memproses
            pembayaran Anda.
          </p>
        </main>
      </div>
    )
  }

  if (stage.name === "result" || restored) {
    const result = stage.name === "result" ? stage.result : restored!
    return (
      <PaymentResultScreen
        result={result}
        onRetry={() => retry(result.bill)}
        onViewBill={() =>
          navigate(`/wali/tagihan/${billId}`, { replace: true })
        }
        onBack={backToBills}
      />
    )
  }

  if (query.data && remainingOf(query.data) > 0) {
    return <Navigate to="/wali/tagihan" replace />
  }

  return (
    <DetailScreen title="Pembayaran">
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat tagihan…" />
      ) : query.isError && !isNotFoundError(query.error) ? (
        <DataState
          state="error"
          title="Tagihan gagal dimuat"
          description="Periksa koneksi Anda, lalu coba lagi."
          action={{ label: "Coba lagi", onClick: () => query.refetch() }}
        />
      ) : (
        <DataState
          state="empty"
          title={
            query.isError ? "Tagihan tidak ditemukan" : "Tagihan sudah lunas"
          }
          description="Tidak ada sisa tagihan yang perlu dibayar."
          action={{ label: "Kembali ke Tagihan", onClick: backToBills }}
        />
      )}
    </DetailScreen>
  )
}

/* ---------- Hasil pembayaran ---------- */

function PaymentResultScreen({
  result,
  onRetry,
  onViewBill,
  onBack,
}: {
  result: PaymentResult
  onRetry: () => void
  onViewBill: () => void
  onBack: () => void
}) {
  const { payment, bill } = result
  const period = formatPeriod(bill.period)
  const remaining = remainingOf(bill)
  const backButton = (
    <Button variant="tertiary" onClick={onBack}>
      Kembali ke Tagihan
    </Button>
  )

  if (payment.status !== "berhasil") {
    return (
      <ResultScreen
        status="error"
        title="Pembayaran gagal"
        pageTitle="Pembayaran"
        description="Transaksi kedaluwarsa atau dibatalkan. Tidak ada dana yang ditarik dan status tagihan tidak berubah."
        footer={
          <>
            <Button
              size="lg"
              onClick={onRetry}
              className={RESULT_BUTTON_DESKTOP}
            >
              Coba Bayar Lagi
            </Button>
            {backButton}
          </>
        }
      >
        <TransactionCard>
          <SummaryRow label="ID transaksi" align="between">
            {payment.id}
          </SummaryRow>
          <SummaryRow label="Tagihan" align="between">
            {period}
          </SummaryRow>
          <SummaryRow label="Nominal" align="between">
            {formatRupiah(payment.amount)}
          </SummaryRow>
          <SummaryRow label="Status tagihan" align="between">
            <StatusBadge category="pembayaran" status={statusOf(bill)} />
          </SummaryRow>
        </TransactionCard>
      </ResultScreen>
    )
  }

  if (remaining > 0) {
    return (
      <ResultScreen
        title="Pembayaran diterima"
        pageTitle="Pembayaran"
        highlight={formatRupiah(payment.amount)}
        description={`Sisa tagihan ${period} sebesar ${formatRupiah(remaining)} tetap dapat dibayar sebelum ${formatDate(bill.dueDate)}.`}
        footer={
          <>
            <Button
              size="lg"
              onClick={onRetry}
              className={RESULT_BUTTON_DESKTOP}
            >
              Bayar Sisa Tagihan
            </Button>
            {backButton}
          </>
        }
      >
        <TransactionCard>
          <SummaryRow label="ID transaksi" align="between">
            {payment.id}
          </SummaryRow>
          <SummaryRow label="Metode" align="between">
            {payment.method}
          </SummaryRow>
          <SummaryRow label="Sisa tagihan" align="between">
            {formatRupiah(remaining)}
          </SummaryRow>
          <SummaryRow label="Status tagihan" align="between">
            <StatusBadge category="pembayaran" status={statusOf(bill)} />
          </SummaryRow>
        </TransactionCard>
      </ResultScreen>
    )
  }

  return (
    <ResultScreen
      title="Pembayaran berhasil"
      pageTitle="Pembayaran"
      highlight={formatRupiah(payment.amount)}
      description={`Tagihan ${period} untuk ${bill.studentName} sudah lunas.`}
      footer={
        <>
          <Button
            size="lg"
            onClick={onViewBill}
            className={RESULT_BUTTON_DESKTOP}
          >
            Lihat Detail Tagihan
          </Button>
          {backButton}
        </>
      }
    >
      <TransactionCard>
        <SummaryRow label="ID transaksi" align="between">
          {payment.id}
        </SummaryRow>
        <SummaryRow label="Metode" align="between">
          {payment.method}
        </SummaryRow>
        <SummaryRow label="Waktu" align="between">
          {formatDateTime(payment.createdAt)}
        </SummaryRow>
        <SummaryRow label="Status tagihan" align="between">
          <StatusBadge category="pembayaran" status="lunas" />
        </SummaryRow>
      </TransactionCard>
    </ResultScreen>
  )
}

function TransactionCard({ children }: { children: React.ReactNode }) {
  return (
    <Card size="compact" className="w-full text-left">
      <CardHeader>
        <CardTitle>Rincian Transaksi</CardTitle>
      </CardHeader>
      <CardContent>
        <dl className="flex flex-col gap-ns-m">{children}</dl>
      </CardContent>
    </Card>
  )
}

export { BayarTagihan }
