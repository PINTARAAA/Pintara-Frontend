import * as React from "react"
import { type UseQueryResult } from "@tanstack/react-query"
import { SearchIcon, UsersIcon } from "lucide-react"
import { Link } from "react-router"

import {
  DataState,
  DataTable,
  ListItem,
  createDataTableColumnHelper,
} from "@/components"
import { formatDaysAgo } from "@/lib/format"
import type { ScheduleBoard } from "@/types/jadwal-les"
import type { Offer } from "@/types/penawaran"

/*
 * P5 · Perlu Dijadwalkan (submenu Jadwal)
 *
 * Penawaran yang sudah diterima tutor (P4) tetapi belum punya jadwal.
 * Ketuk baris → atur jadwal. Tabel (desktop) / kartu (mobile) dengan
 * pencarian nama siswa/tutor.
 */
const BASE = "/pengelola/les/jadwal"
const needColumn = createDataTableColumnHelper<Offer>()

const columns = needColumn.columns([
  needColumn.accessor("student.name", {
    header: "Siswa × Tutor",
    cell: ({ row }) => (
      <Link
        to={`${BASE}/atur/${row.original.id}`}
        className="font-bold text-primary-text-primary hover:underline"
      >
        {row.original.student.name} × {row.original.tutor.name}
      </Link>
    ),
  }),
  needColumn.accessor("subjects", {
    header: "Mata pelajaran",
    cell: ({ row }) => row.original.subjects.join(", "),
  }),
  needColumn.accessor("answeredAt", {
    header: "Diterima",
    cell: ({ row }) =>
      formatDaysAgo(row.original.answeredAt ?? row.original.sentAt),
  }),
])

function PerluDijadwalkanPanel({
  query,
}: {
  query: UseQueryResult<ScheduleBoard>
}) {
  const [search, setSearch] = React.useState("")
  const needle = search.trim().toLowerCase()
  const rows = (query.data?.toSchedule ?? []).filter(
    (o) =>
      !needle ||
      o.student.name.toLowerCase().includes(needle) ||
      o.tutor.name.toLowerCase().includes(needle)
  )

  return (
    <DataTable
      key={needle}
      columns={columns}
      data={rows}
      getRowId={(o) => o.id}
      manualPagination={false}
      manualSorting={false}
      defaultPageSize={8}
      pageSizeOptions={[8, 16, 24, 48]}
      itemLabel="penawaran"
      searchValue={search}
      onSearchChange={setSearch}
      searchPlaceholder="Cari nama siswa atau tutor"
      isLoading={query.isPending}
      isError={query.isError}
      onRetry={() => query.refetch()}
      renderListItem={(o) => (
        <ListItem
          key={o.id}
          title={`${o.student.name} × ${o.tutor.name}`}
          description={`${o.subjects.join(", ")} · diterima ${formatDaysAgo(o.answeredAt ?? o.sentAt)}`}
          chevron
          render={<Link to={`${BASE}/atur/${o.id}`} />}
        />
      )}
      emptyState={
        <DataState
          state="empty"
          icon={needle ? <SearchIcon /> : <UsersIcon />}
          title={
            needle
              ? "Penawaran tidak ditemukan"
              : "Semua sudah dijadwalkan"
          }
          description={
            needle
              ? "Tidak ada penawaran yang cocok dengan pencarian."
              : "Semua penawaran yang diterima tutor sudah dijadwalkan."
          }
        />
      }
    />
  )
}

export { PerluDijadwalkanPanel }
