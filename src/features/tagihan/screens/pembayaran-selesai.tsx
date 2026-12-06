import { useQuery } from "@tanstack/react-query"
import { Navigate, useNavigate, useSearchParams } from "react-router"

import { DataState, DetailScreen } from "@/components"
import { isNotFoundError, paymentResultQuery } from "@/features/tagihan/api"
import { saveConfirmedPayment } from "@/features/tagihan/lib"

/*
 * W6 · Kembali dari Midtrans · /wali/pembayaran/selesai
 *
 * Tujuan PAYMENT_FINISH_URL di BE (callbacks.finish/unfinish/error Snap;
 * docs/API.md §3.7.2). Midtrans menambahkan ?order_id=…&status_code=…&
 * transaction_status=…. Layar ini mencari tagihan transaksi lewat
 * GET /wali/pembayaran/:order_id lalu meneruskan ke layar status
 * /wali/tagihan/:billId/bayar?trx=… (menunggu / sedang dikonfirmasi /
 * berhasil / gagal).
 *
 * Redirect bukan bukti lunas: query bisa dimanipulasi, jadi status selalu
 * dibaca dari BE. `transaction_status` settlement/capture hanya dipakai
 * untuk menampilkan "Pembayaran sedang dikonfirmasi" alih-alih tombol
 * Lanjutkan Pembayaran selama BE belum menerima konfirmasi.
 */
const PAID_AT_GATEWAY = new Set(["settlement", "capture"])

function PembayaranSelesai() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const orderId = params.get("order_id")?.trim() ?? ""
  const query = useQuery({
    ...paymentResultQuery(orderId),
    enabled: orderId !== "",
    retry: false,
  })
  const backToBills = () => navigate("/wali/tagihan", { replace: true })

  if (query.data) {
    const { payment } = query.data
    if (
      payment.status === "menunggu" &&
      PAID_AT_GATEWAY.has(params.get("transaction_status") ?? "")
    ) {
      saveConfirmedPayment(payment.id)
    }
    return (
      <Navigate
        to={`/wali/tagihan/${payment.billId}/bayar?trx=${encodeURIComponent(payment.id)}`}
        replace
      />
    )
  }

  return (
    <DetailScreen title="Pembayaran" backTo="/wali/tagihan" backLabel="Tagihan">
      {orderId && query.isPending ? (
        <DataState state="loading" loadingLabel="Memeriksa pembayaran…" />
      ) : orderId && query.isError && !isNotFoundError(query.error) ? (
        <DataState
          state="error"
          title="Pembayaran gagal dimuat"
          description="Periksa koneksi Anda, lalu coba lagi."
          action={{ label: "Coba lagi", onClick: () => query.refetch() }}
        />
      ) : (
        <DataState
          state="empty"
          title="Pembayaran tidak ditemukan"
          description="Tautan kembali dari halaman pembayaran tidak lengkap atau transaksinya bukan milik akun ini. Cek status di Riwayat Pembayaran."
          action={{ label: "Kembali ke Tagihan", onClick: backToBills }}
        />
      )}
    </DetailScreen>
  )
}

export { PembayaranSelesai }
