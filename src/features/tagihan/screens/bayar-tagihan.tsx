import * as React from "react"
import { format } from "date-fns"
import { id as localeId } from "date-fns/locale"
import { Navigate } from "react-router"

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
import { isNotFoundError, remainingOf, statusOf } from "@/features/tagihan/api"
import { useBillPaymentFlow } from "@/features/tagihan/hooks"
import { formatPeriod, isFundsCapturedFailure } from "@/features/tagihan/lib"
import { formatRupiah, formatDate, formatDateTime } from "@/lib/format"
import type { PaymentResult } from "@/types/tagihan"

const CONFIRM_MINUTES = 5

function BayarTagihan({
  billId: billIdProp,
  trx: trxProp,
}: { billId?: string; trx?: string } = {}) {
  const {
    billId,
    query,
    result,
    current,
    refetch,
    confirmedTrx,
    openGateway,
    retry,
    backToBills,
    navigate,
    processing,
    trx,
  } = useBillPaymentFlow({ billId: billIdProp, trx: trxProp })

  if (processing || (!!trx && result.isPending)) {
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

  if (
    current?.payment.status === "menunggu" &&
    remainingOf(current.bill) === 0
  ) {
    return (
      <ResultScreen
        status="success"
        title="Tagihan sudah lunas"
        pageTitle="Pembayaran"
        description={`Tagihan ${formatPeriod(current.bill.period)} untuk ${current.bill.studentName} sudah dibayar, sehingga transaksi ${current.payment.number ?? current.payment.id} tidak perlu diselesaikan. Jangan lanjutkan pembayaran di Midtrans; transaksi ini akan kedaluwarsa otomatis.`}
        footer={
          <>
            <Button
              size="lg"
              onClick={() =>
                navigate(`/wali/tagihan/${billId}`, { replace: true })
              }
              className={RESULT_BUTTON_DESKTOP}
            >
              Lihat Detail Tagihan
            </Button>
            <Button variant="tertiary" onClick={backToBills}>
              Kembali ke Tagihan
            </Button>
          </>
        }
      />
    )
  }

  if (current?.payment.status === "menunggu") {
    return (
      <PendingPaymentScreen
        result={current}
        confirming={confirmedTrx === current.payment.id}
        checking={result.isFetching}
        onPay={() => openGateway(current.payment)}
        onCheck={() => void refetch()}
        onBack={backToBills}
      />
    )
  }

  if (current) {
    return (
      <PaymentResultScreen
        result={current}
        onRetry={() => retry(current.bill)}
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

function PendingPaymentScreen({
  result,
  confirming,
  checking,
  onPay,
  onCheck,
  onBack,
}: {
  result: PaymentResult
  confirming: boolean
  checking: boolean
  onPay: () => void
  onCheck: () => void
  onBack: () => void
}) {
  const { payment, bill } = result
  const period = formatPeriod(bill.period)
  const deadline = payment.expiresAt
    ? format(payment.expiresAt, "d MMMM yyyy, HH.mm", { locale: localeId })
    : null
  const checkButton = (
    <Button
      variant={confirming ? "primary" : "tertiary"}
      size={confirming ? "lg" : undefined}
      className={confirming ? RESULT_BUTTON_DESKTOP : undefined}
      onClick={onCheck}
      disabled={checking}
    >
      {checking ? "Memeriksa…" : "Cek Status"}
    </Button>
  )

  return (
    <ResultScreen
      status="pending"
      title={
        confirming ? "Pembayaran sedang dikonfirmasi" : "Menunggu pembayaran"
      }
      pageTitle="Pembayaran"
      highlight={formatRupiah(payment.amount)}
      description={
        confirming
          ? `Pembayaran tagihan ${period} sudah kami terima. Konfirmasi memerlukan sekitar ${CONFIRM_MINUTES} menit, lalu status berubah otomatis menjadi Lunas.`
          : `Selesaikan pembayaran tagihan ${period} di halaman Midtrans${deadline ? ` sebelum ${deadline}` : ""}. Setelah membayar, konfirmasi memerlukan sekitar ${CONFIRM_MINUTES} menit.`
      }
      footer={
        confirming ? (
          <>
            {checkButton}
            <Button variant="secondary" onClick={onPay}>
              Buka Halaman Pembayaran
            </Button>
            <Button variant="tertiary" onClick={onBack}>
              Kembali ke Tagihan
            </Button>
          </>
        ) : (
          <>
            <Button size="lg" onClick={onPay} className={RESULT_BUTTON_DESKTOP}>
              Lanjutkan Pembayaran
            </Button>
            {checkButton}
            <Button variant="tertiary" onClick={onBack}>
              Kembali ke Tagihan
            </Button>
          </>
        )
      }
    >
      <TransactionCard>
        <SummaryRow label="ID transaksi" align="between">
          {payment.number ?? payment.id}
        </SummaryRow>
        <SummaryRow label="Tagihan" align="between">
          {period} · {bill.studentName}
        </SummaryRow>
        {deadline && !confirming && (
          <SummaryRow label="Bayar sebelum" align="between">
            {deadline}
          </SummaryRow>
        )}
        <SummaryRow label="Status" align="between">
          <span className="font-bold text-secondary-text-label">
            {confirming ? "Sedang dikonfirmasi" : "Menunggu pembayaran"}
          </span>
        </SummaryRow>
      </TransactionCard>
      <p
        className="text-center text-caption leading-normal text-grayscale-text-caption"
        aria-live="polite"
      >
        {confirming
          ? `Halaman ini diperbarui otomatis. Belum menyelesaikan pembayaran? Tekan "Buka Halaman Pembayaran" untuk melanjutkan.`
          : `Sudah membayar? Halaman ini berubah otomatis dalam sekitar ${CONFIRM_MINUTES} menit; tidak perlu membayar ulang.`}
      </p>
    </ResultScreen>
  )
}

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

  if (isFundsCapturedFailure(payment)) {
    return (
      <ResultScreen
        status="warning"
        title="Pembayaran perlu ditindaklanjuti"
        pageTitle="Pembayaran"
        highlight={formatRupiah(payment.amount)}
        description={`Dana sudah diterima, tetapi tagihan ${period} sudah dibayar lebih dulu (mis. tunai di LBB), sehingga pembayaran ini tidak diterapkan ke tagihan. Hubungi pengelola LBB dan sebutkan ID transaksi ${payment.number ?? payment.id} untuk pengembalian dana.`}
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
            {payment.number ?? payment.id}
          </SummaryRow>
          <SummaryRow label="Tagihan" align="between">
            {period}
          </SummaryRow>
          <SummaryRow label="Dana diterima" align="between">
            {formatRupiah(payment.amount)}
          </SummaryRow>
          <SummaryRow label="Status tagihan" align="between">
            <StatusBadge category="pembayaran" status={statusOf(bill)} />
          </SummaryRow>
        </TransactionCard>
      </ResultScreen>
    )
  }

  if (payment.status !== "berhasil") {
    return (
      <ResultScreen
        status="error"
        title="Pembayaran gagal"
        pageTitle="Pembayaran"
        description={`${payment.failureReason ? `${payment.failureReason.replace(/\.?$/, ".")} ` : "Transaksi kedaluwarsa atau dibatalkan. "}Tidak ada dana yang ditarik dan status tagihan tidak berubah.`}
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
