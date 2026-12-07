import * as React from "react"
import { useQuery } from "@tanstack/react-query"
import { format } from "date-fns"
import { id as localeId } from "date-fns/locale"
import {
  Navigate,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router"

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
  isNotFoundError,
  paymentResultQuery,
  remainingOf,
  statusOf,
} from "@/features/tagihan/api"
import { usePayBill } from "@/features/tagihan/components"
import {
  closeMidtransPopup,
  formatPeriod,
  isFundsCapturedFailure,
  openMidtransPayment,
  readConfirmedPayment,
  saveConfirmedPayment,
} from "@/features/tagihan/lib"
import { formatRupiah, formatDate, formatDateTime } from "@/lib/format"
import type { Bill, Payment, PaymentResult } from "@/types/tagihan"

/*
 * W6 · Pembayaran · frame "Memproses" → "Menunggu pembayaran" (Midtrans) →
 * "Berhasil - Lunas" / "Berhasil - Sebagian" / "Gagal".
 *
 * Masukan meeting: halaman konfirmasi nominal dihapus. Pembayaran penuh
 * dimulai dari tombol "Bayar Rp…" (PayButton) di kartu Segera dibayar dan
 * Detail Tagihan, lalu layar ini menampilkan hasilnya. "Coba Bayar Lagi"
 * langsung membayar ulang sisa tagihan dengan layar "Memproses" tanpa top
 * app bar.
 *
 * Mode Midtrans (BE PAYMENT_PROVIDER=midtrans): transaksi baru berstatus
 * "menunggu". Layar "Menunggu pembayaran" membuka popup Snap (otomatis saat
 * datang dari PayButton, atau lewat tombol "Lanjutkan Pembayaran") dan
 * mem-poll GET /wali/pembayaran/:trxId tiap 5 detik sampai statusnya
 * berubah. Di lokal tanpa webhook, status baru berubah lewat job
 * rekonsiliasi BE tiap 5 menit (lihat TL-19).
 *
 * Bila popup Snap melaporkan sukses, atau wali kembali dari Midtrans dengan
 * status settlement, layar berganti "Pembayaran sedang dikonfirmasi" yang memberi
 * tahu wali bahwa pembayarannya sudah diterima dan konfirmasi memerlukan
 * sekitar 5 menit. Nomor transaksi itu disimpan di sessionStorage agar pesan
 * tetap tampil saat dimuat ulang, dan popup Snap tidak lagi dibuka otomatis
 * untuknya. Tidak ada penanda manual dari wali (bisa disalahgunakan tanpa
 * membayar); bila callback Snap hilang, polling tetap mendeteksi lunas.
 *
 * Desktop (≥ lg, frame "… (Desktop)"): Page header "Pembayaran" tanpa
 * tautan kembali, isi 560px di tengah, tombol hasil berukuran medium
 * berdampingan.
 *
 * Nomor transaksi disimpan di URL (?trx=…) agar hasil tetap tampil saat
 * halaman dimuat ulang. Tanpa ?trx= (mis. tautan lama ke halaman
 * konfirmasi) dan tagihan belum lunas → kembali ke Tagihan.
 */
const POLL_INTERVAL = 5_000
/* Perkiraan jeda konfirmasi: job rekonsiliasi BE berjalan tiap 5 menit */
const CONFIRM_MINUTES = 5

/*
 * Dipakai dua rute:
 *   /wali/tagihan/:billId/bayar?trx=…   layar proses (props kosong)
 *   /wali/pembayaran/selesai?order_id=… halaman akhir; PembayaranSelesai
 *     mengisi `billId` & `trx` dari transaksi.
 * Di layar proses, begitu pembayaran selesai (Snap sukses, atau polling
 * melihat status berubah dari menunggu ke final) wali diarahkan ke halaman
 * akhir /wali/pembayaran/selesai, tujuan PAYMENT_FINISH_URL BE.
 */
function BayarTagihan({
  billId: billIdProp,
  trx: trxProp,
}: { billId?: string; trx?: string } = {}) {
  const routeParams = useParams()
  const billId = billIdProp ?? routeParams.billId ?? ""
  /* Ditampilkan sebagai halaman akhir /wali/pembayaran/selesai */
  const finishPage = trxProp != null
  const navigate = useNavigate()
  const location = useLocation()
  const [params, setParams] = useSearchParams()
  const query = useQuery(billQuery(billId))
  const [processing, setProcessing] = React.useState(false)
  const pay = usePayBill(billId)

  /* Hasil transaksi dari URL; diabaikan bila bukan untuk tagihan ini */
  const trx = trxProp ?? params.get("trx")
  const result = useQuery({
    ...paymentResultQuery(trx ?? ""),
    enabled: !!trx && !processing,
    retry: false,
    /* Transaksi Midtrans yang masih menunggu: cek ulang berkala */
    refetchInterval: (q) =>
      q.state.data?.payment.status === "menunggu" ? POLL_INTERVAL : false,
  })
  const current = result.data?.payment.billId === billId ? result.data : null
  const { refetch } = result
  const [confirmedTrx, setConfirmedTrx] = React.useState(readConfirmedPayment)
  const markConfirmed = React.useCallback((trxId: string) => {
    saveConfirmedPayment(trxId)
    setConfirmedTrx(trxId)
  }, [])

  /* Transaksi baru (bayar ulang): kembali ke layar proses */
  const setTrx = (value: string) => {
    if (finishPage) {
      navigate(
        `/wali/tagihan/${billId}/bayar?trx=${encodeURIComponent(value)}`,
        { replace: true }
      )
      return
    }
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.set("trx", value)
        return next
      },
      { replace: true }
    )
  }

  /* Halaman akhir pembayaran (tujuan PAYMENT_FINISH_URL) */
  const goToFinish = React.useCallback(
    (payment: Payment, gatewayStatus?: string) => {
      const query = new URLSearchParams({
        order_id: payment.number ?? payment.id,
      })
      if (gatewayStatus) query.set("transaction_status", gatewayStatus)
      navigate(`/wali/pembayaran/selesai?${query}`, { replace: true })
    },
    [navigate]
  )

  /*
   * Buka popup Snap / halaman hosted; status tetap dibaca dari BE.
   * Snap sukses → halaman akhir, sama seperti redirect Midtrans pada halaman
   * Snap penuh.
   */
  const openGateway = React.useCallback(
    (payment: Payment) => {
      openMidtransPayment(payment)
        .then((outcome) => {
          if (outcome === "success") {
            markConfirmed(payment.id)
            if (!finishPage) {
              goToFinish(payment, "settlement")
              return
            }
          }
          /* Juga saat ditutup: popup mungkin sempat menampilkan sukses */
          void refetch()
        })
        .catch(() =>
          toast.error("Halaman pembayaran gagal dibuka", {
            description: "Periksa koneksi Anda, lalu coba lagi.",
          })
        )
    },
    [refetch, markConfirmed, finishPage, goToFinish]
  )

  /*
   * Tagihan lunas lewat cara lain (mis. pengelola mencatat tunai) selagi
   * transaksi masih menunggu: tutup popup Snap agar wali tidak membayar.
   */
  const billPaidElsewhere =
    current?.payment.status === "menunggu" && remainingOf(current.bill) === 0
  React.useEffect(() => {
    if (billPaidElsewhere) closeMidtransPopup()
  }, [billPaidElsewhere])

  /*
   * Polling melihat transaksi berubah dari menunggu ke final (mis. callback
   * Snap hilang karena popup ditutup) → tetap arahkan ke halaman akhir.
   */
  const sawPending = React.useRef(false)
  React.useEffect(() => {
    if (finishPage || !current) return
    if (current.payment.status === "menunggu") {
      sawPending.current = true
      return
    }
    if (sawPending.current) {
      sawPending.current = false
      goToFinish(current.payment)
    }
  }, [finishPage, current, goToFinish])

  /*
   * Datang dari PayButton dengan transaksi menunggu → buka Snap sekali,
   * kecuali transaksi itu sudah ditandai dibayar. State navigasi dibersihkan
   * agar muat ulang tidak membuka popup lagi.
   */
  const shouldOpen =
    (location.state as { openGateway?: boolean } | null)?.openGateway === true
  const opened = React.useRef(false)
  React.useEffect(() => {
    if (opened.current) return
    if (!shouldOpen || current?.payment.status !== "menunggu") return
    /* Tagihan sudah lunas lewat cara lain: transaksi ini tak perlu dibayar */
    if (remainingOf(current.bill) === 0) return
    opened.current = true
    navigate(`${location.pathname}${location.search}`, {
      replace: true,
      state: null,
    })
    if (confirmedTrx !== current.payment.id) openGateway(current.payment)
  }, [
    shouldOpen,
    current,
    confirmedTrx,
    navigate,
    location.pathname,
    location.search,
    openGateway,
  ])

  /* Bayar ulang sisa tagihan; gagal dimulai → hasil sebelumnya tampil lagi */
  const retry = (bill: Bill) => {
    setProcessing(true)
    window.scrollTo({ top: 0 })
    pay.mutate(remainingOf(bill), {
      onSuccess: (next) => {
        setProcessing(false)
        setTrx(next.payment.id)
        if (next.payment.status === "menunggu") openGateway(next.payment)
      },
      onError: () => setProcessing(false),
    })
  }

  const backToBills = () => navigate("/wali/tagihan", { replace: true })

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

  /*
   * Transaksi Midtrans masih menunggu, tetapi tagihan sudah lunas lewat cara
   * lain (mis. dicatat tunai oleh pengelola): jangan minta wali membayar.
   */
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

/* ---------- Menunggu pembayaran (Midtrans) ---------- */

function PendingPaymentScreen({
  result,
  confirming,
  checking,
  onPay,
  onCheck,
  onBack,
}: {
  /*
   * confirming: Snap melaporkan sukses, atau wali kembali dari Midtrans
   * dengan status settlement. Tidak ada lagi tombol "Saya Sudah Membayar":
   * wali bisa menekannya tanpa membayar lalu terkunci dari Lanjutkan
   * Pembayaran. Di layar konfirmasi, "Buka Halaman Pembayaran" tetap ada
   * sehingga wali selalu bisa melanjutkan atau melihat status di Snap.
   */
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
      title={confirming ? "Pembayaran sedang dikonfirmasi" : "Menunggu pembayaran"}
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

  /* Dana sudah diterima Midtrans tetapi tidak diterapkan ke tagihan */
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
