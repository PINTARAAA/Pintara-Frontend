import * as React from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useNavigate, useParams, useSearchParams } from "react-router"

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
  toast,
} from "@/components"
import { SummaryRow } from "@/features/pendaftaran/components"
import {
  billQuery,
  createPayment,
  isNotFoundError,
  paymentResultQuery,
  remainingOf,
  statusOf,
} from "@/features/tagihan/api"
import { formatPeriod } from "@/features/tagihan/lib"
import { useGoBack } from "@/hooks"
import { getErrorMessage } from "@/lib/api"
import { formatRupiah, formatDate, formatDateTime } from "@/lib/format"
import type { Bill, PaymentResult } from "@/types/tagihan"

/*
 * W6 · Pembayaran · frame "Pilih nominal" → "Memproses" → "Berhasil -
 * Lunas" / "Berhasil - Sebagian" / "Gagal".
 *
 * Nominal: selalu bayar penuh sebesar sisa tagihan (opsi bayar sebagian
 * dihapus atas masukan meeting). Selama pembayaran diproses BE tampil layar
 * "Memproses" tanpa top app bar.
 *
 * Desktop (≥ lg, frame "… (Desktop)"): Konfirmasi nominal = Page header
 * (kembali "Detail Tagihan"), formulir selebar 720px (kotak nominal penuh,
 * tombol Batal + Lanjut di bawah garis).
 * Memproses & hasil: Page header "Pembayaran" tanpa tautan kembali, isi
 * 560px di tengah, tombol hasil berukuran medium berdampingan.
 *
 * Nomor transaksi disimpan di URL (?trx=…) agar hasil tetap tampil saat
 * halaman dimuat ulang.
 */
type Stage =
  | { name: "form" }
  | { name: "processing" }
  | { name: "result"; result: PaymentResult }

function BayarTagihan() {
  const { billId = "" } = useParams()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const queryClient = useQueryClient()
  const query = useQuery(billQuery(billId))
  const [stage, setStage] = React.useState<Stage>({ name: "form" })

  /* Hasil transaksi dari URL; diabaikan bila bukan untuk tagihan ini */
  const trx = params.get("trx")
  const restore = useQuery({
    ...paymentResultQuery(trx ?? ""),
    enabled: !!trx && stage.name === "form",
    retry: false,
  })
  const restored =
    stage.name === "form" && restore.data?.payment.billId === billId
      ? restore.data
      : null
  const setTrx = (value: string | null) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (value) next.set("trx", value)
        else next.delete("trx")
        return next
      },
      { replace: true }
    )

  const pay = useMutation({
    mutationFn: (amount: number) =>
      createPayment(billId, amount, {
        /* Hanya development: ?hasil=gagal mensimulasikan transaksi kedaluwarsa */
        simulateFailure: import.meta.env.DEV && params.get("hasil") === "gagal",
      }),
    networkMode: "always",
    onMutate: () => {
      setStage({ name: "processing" })
      window.scrollTo({ top: 0 })
    },
    onSuccess: (result) => {
      queryClient.setQueryData(billQuery(billId).queryKey, result.bill)
      void queryClient.invalidateQueries({ queryKey: ["tagihan"] })
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] })
      setStage({ name: "result", result })
      setTrx(result.payment.id)
    },
    onError: (error) => {
      setStage({ name: "form" })
      /* Sisa tagihan mungkin sudah berubah (mis. 400 nominal tidak valid) */
      void queryClient.invalidateQueries({ queryKey: billQuery(billId).queryKey })
      toast.error("Pembayaran gagal dimulai", {
        /* Pesan BE tidak selalu diakhiri titik */
        description: `${getErrorMessage(error).replace(/\.?$/, ".")} Tidak ada dana yang ditarik.`,
      })
    },
  })

  const backToBills = () => navigate("/wali/tagihan", { replace: true })

  const restoring = stage.name === "form" && !!trx && restore.isPending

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
    return (
      <PaymentResultScreen
        result={stage.name === "result" ? stage.result : restored!}
        onRetry={() => {
          setStage({ name: "form" })
          setTrx(null)
        }}
        onViewBill={() =>
          navigate(`/wali/tagihan/${billId}`, { replace: true })
        }
        onBack={backToBills}
      />
    )
  }

  if (query.data && remainingOf(query.data) > 0) {
    return (
      <PaymentForm
        bill={query.data}
        submitting={pay.isPending}
        onSubmit={(amount) => pay.mutate(amount)}
      />
    )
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

/* ---------- Konfirmasi nominal ---------- */

/*
 * Masukan meeting: opsi "Bayar sebagian" dihapus; wali selalu membayar
 * penuh sebesar sisa tagihan.
 */
function PaymentForm({
  bill,
  submitting,
  onSubmit,
}: {
  bill: Bill
  submitting: boolean
  onSubmit: (amount: number) => void
}) {
  const goBack = useGoBack()
  const remaining = remainingOf(bill)
  const handleSubmit = () => onSubmit(remaining)

  return (
    <DetailScreen
      title="Pembayaran"
      surface="default"
      desktopHeader="page"
      backLabel="Detail Tagihan"
      desktopWidth="form"
      desktopActions="none"
      className="gap-ns-2xl lg:pt-ns-3xl"
      footer={
        <Button onClick={handleSubmit} disabled={submitting}>
          Lanjut ke Pembayaran
        </Button>
      }
    >
      <div className="contents lg:flex lg:flex-col lg:gap-ns-2xl">
        <div className="flex flex-col gap-ns-2xs rounded-(--comp-radius-md) bg-grayscale-surface-subtitle px-ns-l py-ns-m leading-normal">
          <p className="text-caption text-grayscale-text-caption">
            Tagihan {formatPeriod(bill.period)} · {bill.studentName}
          </p>
          <p className="text-body font-bold text-grayscale-text-title">
            Sisa tagihan {formatRupiah(remaining)}
          </p>
        </div>

        <section className="flex flex-col gap-ns-m leading-normal">
          <h2 className="text-body font-bold text-grayscale-text-title">
            Nominal pembayaran
          </h2>
          <div className="flex items-center justify-between gap-ns-m rounded-(--comp-radius-md) border border-primary-border-default px-ns-l py-ns-m">
            <div className="flex min-w-0 flex-col gap-ns-2xs">
              <p className="text-subtitle font-bold text-grayscale-text-title">
                Bayar penuh
              </p>
              <p className="text-caption text-grayscale-text-caption">
                {bill.paid > 0
                  ? "Melunasi sisa tagihan sekaligus."
                  : "Melunasi tagihan sekaligus."}
              </p>
            </div>
            <p className="shrink-0 text-h4 font-bold whitespace-nowrap text-grayscale-text-title">
              {formatRupiah(remaining)}
            </p>
          </div>
        </section>

        <div className="hidden justify-end gap-ns-m border-t border-grayscale-border-default pt-ns-2xl lg:flex">
          <Button variant="secondary" onClick={() => goBack()}>
            Batal
          </Button>
          <Button onClick={handleSubmit} disabled={submitting}>
            Lanjut ke Pembayaran
          </Button>
        </div>
      </div>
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
