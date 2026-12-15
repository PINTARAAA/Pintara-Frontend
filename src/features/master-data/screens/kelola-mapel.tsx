import { useQuery } from "@tanstack/react-query"
import { BookOpenIcon, PlusIcon } from "lucide-react"
import { Link, useNavigate } from "react-router"

import {
  Button,
  DataState,
  DetailScreen,
  ListItem,
  StatusBadge,
} from "@/components"
import { DashboardList } from "@/features/dashboard/components"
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
        <DashboardList>
          {query.data.map((subject) => (
            <ListItem
              key={subject.id}
              icon={<BookOpenIcon />}
              title={subject.name}
              description={`Jenjang ${subject.levels.join(", ")}`}
              badge={
                subject.isActive ? undefined : (
                  <StatusBadge category="akun" status="nonaktif" />
                )
              }
              chevron
              render={<Link to={`/pengelola/mapel/${subject.id}`} />}
            />
          ))}
        </DashboardList>
      )}
    </DetailScreen>
  )
}

export { KelolaMapel }
