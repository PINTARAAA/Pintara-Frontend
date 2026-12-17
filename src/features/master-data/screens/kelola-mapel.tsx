import { useQuery } from "@tanstack/react-query"
import { PlusIcon } from "lucide-react"
import { useNavigate } from "react-router"

import { Button, DataState, DetailScreen } from "@/components"
import { SubjectTable } from "@/features/master-data/components"
import { allSubjectsQuery } from "@/features/master-data/api"
import { getErrorMessage } from "@/lib/api"

function KelolaMapel() {
  const navigate = useNavigate()
  const query = useQuery(allSubjectsQuery())

  return (
    <DetailScreen
      title="Mata Pelajaran"
      backLabel="Beranda"
      backTo="/"
      desktopHeader="page"
      desktopActions="header"
      desktopWidth="wide"
      desktopDescription="Mata pelajaran yang bisa dipilih di pendaftaran dan data tutor"
      footer={
        <Button onClick={() => navigate("/pengelola/mapel/tambah")}>
          <PlusIcon />
          Tambah Mata Pelajaran
        </Button>
      }
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat mata pelajaran…" />
      ) : query.isError ? (
        <DataState
          state="error"
          title="Mata pelajaran gagal dimuat"
          description={getErrorMessage(query.error)}
          action={{ label: "Coba lagi", onClick: () => query.refetch() }}
        />
      ) : query.data.length === 0 ? (
        <DataState
          state="empty"
          title="Belum ada mata pelajaran"
          description="Pendaftaran baru butuh minimal satu mata pelajaran aktif."
        />
      ) : (
        <SubjectTable subjects={query.data} />
      )}
    </DetailScreen>
  )
}

export { KelolaMapel }
