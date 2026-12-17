import { useQuery } from "@tanstack/react-query"
import { PlusIcon } from "lucide-react"
import { useNavigate } from "react-router"

import { Button, DataState, DetailScreen } from "@/components"
import { SessionTypeTable } from "@/features/keuangan/components"
import { allSessionTypesQuery } from "@/features/master-data"
import { getErrorMessage } from "@/lib/api"

function JenisSesi() {
  const navigate = useNavigate()
  const query = useQuery(allSessionTypesQuery())

  return (
    <DetailScreen
      title="Jenis Sesi"
      backLabel="Laporan Keuangan"
      backTo="/pengelola/laporan-keuangan"
      desktopHeader="page"
      desktopActions="header"
      desktopWidth="wide"
      desktopDescription="Durasi, tarif per sesi, dan honor tutor untuk setiap jenis les"
      footer={
        <Button
          onClick={() =>
            navigate("/pengelola/laporan-keuangan/jenis-sesi/tambah")
          }
        >
          <PlusIcon />
          Tambah Jenis Sesi
        </Button>
      }
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat jenis sesi…" />
      ) : query.isError ? (
        <DataState
          state="error"
          title="Jenis sesi gagal dimuat"
          description={getErrorMessage(query.error)}
          action={{ label: "Coba lagi", onClick: () => query.refetch() }}
        />
      ) : query.data.length === 0 ? (
        <DataState
          state="empty"
          title="Belum ada jenis sesi"
          description="Pendaftaran baru butuh minimal satu jenis sesi aktif."
        />
      ) : (
        <SessionTypeTable types={query.data} />
      )}
    </DetailScreen>
  )
}

export { JenisSesi }
