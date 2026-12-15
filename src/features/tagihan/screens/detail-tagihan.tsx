import { useQuery } from "@tanstack/react-query"
import { useNavigate, useParams } from "react-router"

import { DetailScreen, DataState } from "@/components"
import { billQuery, isNotFoundError, remainingOf } from "@/features/tagihan/api"
import { BillDetailCard, PayButton } from "@/features/tagihan/components"

function DetailTagihan() {
  const { billId = "" } = useParams()
  const navigate = useNavigate()
  const query = useQuery(billQuery(billId))
  const bill = query.data
  const remaining = bill ? remainingOf(bill) : 0

  return (
    <DetailScreen
      title="Detail Tagihan"
      desktopHeader="page"
      backLabel="Tagihan"
      backTo="/wali/tagihan"
      desktopActions="header"
      className="lg:pt-ns-3xl"
      footer={bill && remaining > 0 && <PayButton bill={bill} />}
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat tagihan…" />
      ) : query.isError ? (
        isNotFoundError(query.error) ? (
          <DataState
            state="empty"
            title="Tagihan tidak ditemukan"
            description="Tagihan ini mungkin sudah tidak tersedia."
            action={{
              label: "Kembali ke Tagihan",
              onClick: () => navigate("/wali/tagihan", { replace: true }),
            }}
          />
        ) : (
          <DataState
            state="error"
            title="Tagihan gagal dimuat"
            description="Periksa koneksi Anda, lalu coba lagi."
            action={{ label: "Coba lagi", onClick: () => query.refetch() }}
          />
        )
      ) : bill ? (
        <BillDetailCard bill={bill} />
      ) : null}
    </DetailScreen>
  )
}

export { DetailTagihan }
