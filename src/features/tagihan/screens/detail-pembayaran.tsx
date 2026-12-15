import { useQuery } from "@tanstack/react-query"
import { useNavigate, useParams } from "react-router"

import { DetailScreen, DataState } from "@/components"
import {
  PaymentActions,
  PaymentDetailBody,
} from "@/features/tagihan/components"
import { isNotFoundError, paymentResultQuery } from "@/features/tagihan/api"

const RIWAYAT = "/wali/tagihan?tab=riwayat"

function DetailPembayaran() {
  const { trxId = "" } = useParams()
  const navigate = useNavigate()
  const query = useQuery(paymentResultQuery(trxId))
  const result = query.data

  return (
    <DetailScreen
      title="Detail Pembayaran"
      desktopHeader="page"
      backLabel="Tagihan"
      backTo={RIWAYAT}
      desktopActions="header"
      className="lg:pt-ns-3xl"
      footer={result && <PaymentActions result={result} />}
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
        <PaymentDetailBody result={result} />
      ) : null}
    </DetailScreen>
  )
}

export { DetailPembayaran }
