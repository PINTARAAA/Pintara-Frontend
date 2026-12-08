import { useQuery } from "@tanstack/react-query"
import { useNavigate, useSearchParams } from "react-router"

import { DataState, DetailScreen } from "@/components"
import { isNotFoundError, paymentResultQuery } from "@/features/tagihan/api"
import { saveConfirmedPayment } from "@/features/tagihan/lib"

import { BayarTagihan } from "./bayar-tagihan"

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
    return <BayarTagihan billId={payment.billId} trx={payment.id} />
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
