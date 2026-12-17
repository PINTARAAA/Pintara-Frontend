import * as React from "react"
import { type UseQueryResult } from "@tanstack/react-query"
import { CalendarIcon, SearchIcon } from "lucide-react"
import { Link } from "react-router"

import {
  DataState,
  DataTable,
  ListItem,
  createDataTableColumnHelper,
} from "@/components"
import { formatSessions } from "@/features/jadwal-les/api"
import { formatDateLong } from "@/lib/format"
import type { Pair, ScheduleBoard } from "@/types/jadwal-les"

const BASE = "/pengelola/les/jadwal"
const jadwalColumn = createDataTableColumnHelper<Pair>()

const columns = jadwalColumn.columns([
  jadwalColumn.accessor("student.name", {
    header: "Siswa",
    cell: ({ row }) => (
      <Link
        to={`${BASE}/${row.original.id}/ubah`}
        className="font-bold text-primary-text-primary hover:underline"
      >
        {row.original.student.name}
      </Link>
    ),
  }),
  jadwalColumn.accessor("tutor.name", { header: "Tutor" }),
  jadwalColumn.accessor("subjects", {
    header: "Mata pelajaran",
    cell: ({ row }) => row.original.subjects.join(", "),
  }),
  jadwalColumn.accessor("sessions", {
    header: "Jadwal",
    cell: ({ row }) => formatSessions(row.original.sessions),
  }),
  jadwalColumn.accessor("effectiveFrom", {
    header: "Berlaku mulai",
    cell: ({ row }) => formatDateLong(row.original.effectiveFrom),
  }),
])

function JadwalAktifPanel({ query }: { query: UseQueryResult<ScheduleBoard> }) {
  const [search, setSearch] = React.useState("")
  const needle = search.trim().toLowerCase()
  const active = query.data?.active ?? []
  const rows = active.filter(
    (p) =>
      !needle ||
      p.student.name.toLowerCase().includes(needle) ||
      p.tutor.name.toLowerCase().includes(needle)
  )

  return (
    <DataTable
      key={needle}
      columns={columns}
      data={rows}
      getRowId={(p) => p.id}
      manualPagination={false}
      manualSorting={false}
      defaultPageSize={8}
      pageSizeOptions={[8, 16, 24, 48]}
      itemLabel="pasangan"
      searchValue={search}
      onSearchChange={setSearch}
      searchPlaceholder="Cari nama siswa atau tutor"
      isLoading={query.isPending}
      isError={query.isError}
      onRetry={() => query.refetch()}
      renderListItem={(p) => (
        <ListItem
          key={p.id}
          title={`${p.student.name} dan ${p.tutor.name}`}
          description={`${formatSessions(p.sessions)}, ${p.subjects.join(", ")}`}
          chevron
          render={<Link to={`${BASE}/${p.id}/ubah`} />}
        />
      )}
      emptyState={
        <DataState
          state="empty"
          icon={needle ? <SearchIcon /> : <CalendarIcon />}
          title={needle ? "Jadwal tidak ditemukan" : "Belum ada jadwal aktif"}
          description={
            needle
              ? "Tidak ada pasangan yang cocok dengan pencarian."
              : "Jadwal les tampil di sini setelah Anda mengaturnya."
          }
        />
      }
    />
  )
}

export { JadwalAktifPanel }
