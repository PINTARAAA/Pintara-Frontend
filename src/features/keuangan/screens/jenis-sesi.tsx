import { useQuery } from "@tanstack/react-query"
import { ClockIcon, PlusIcon } from "lucide-react"
import { Link, useNavigate } from "react-router"

import {
  Button,
  DataState,
  DetailScreen,
  ListItem,
  StatusBadge,
} from "@/components"
import { DashboardList } from "@/features/dashboard/components"
import { allSessionTypesQuery } from "@/features/master-data"
import { getErrorMessage } from "@/lib/api"
import { formatRupiah } from "@/lib/format"

function JenisSesi() {
  const navigate = useNavigate()
  const query = useQuery(allSessionTypesQuery())

  return (
    <DetailScreen
      title="Jenis Sesi"
      backLabel="Laporan Keuangan"
      backTo="/pengelola/laporan-keuangan"
      desktopHeader="page"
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
        <DashboardList>
          {query.data.map((type) => (
            <ListItem
              key={type.id}
              icon={<ClockIcon />}
              title={type.name}
              description={`${type.durationMinutes} menit · Tarif ${formatRupiah(type.pricePerSession)} · Honor tutor ${formatRupiah(type.tutorHonorPerSession)} · Kas LBB ${formatRupiah(type.institutionFee)}`}
              badge={
                type.isActive ? undefined : (
                  <StatusBadge category="akun" status="nonaktif" />
                )
              }
              chevron
              render={
                <Link
                  to={`/pengelola/laporan-keuangan/jenis-sesi/${type.id}`}
                />
              }
            />
          ))}
        </DashboardList>
      )}
    </DetailScreen>
  )
}

export { JenisSesi }
