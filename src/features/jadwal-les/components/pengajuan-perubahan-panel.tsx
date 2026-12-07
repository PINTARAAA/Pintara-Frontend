import * as React from "react"
import { useQuery, type UseQueryResult } from "@tanstack/react-query"
import { RotateCwIcon, SearchIcon } from "lucide-react"
import { Link } from "react-router"

import {
  Badge,
  DataState,
  DataTable,
  ListItem,
  type FilterValues,
  createDataTableColumnHelper,
} from "@/components"
import { formatChangeTitle } from "@/features/jadwal/lib"
import { stopPeriod, stopRequestsQuery } from "@/features/jadwal-les/api"
import { formatDayMonth } from "@/lib/format"
import type { StatusTone } from "@/lib/constants"
import type { ScheduleBoard, StopRequest } from "@/types/jadwal-les"

/*
 * P5 · Pengajuan Perubahan (submenu Jadwal)
 *
 * Pengajuan perubahan jadwal dari wali (W4) dan pengajuan berhenti / cuti
 * (temuan #49) — keduanya menunggu keputusan pengelola, jadi digabung dalam
 * satu tabel berkolom Jenis. Ketuk baris → tinjau (tujuan mengikuti jenis).
 *
 * Desktop: Page header "Pengajuan Perubahan" + tabel dengan pencarian dan
 * filter jenis.
 */
type Jenis = "jadwal" | "berhenti" | "cuti"

type Row = {
  /* id unik gabungan: id mentah bisa sama antar sumber */
  key: string
  id: string
  jenis: Jenis
  student: string
  tutor: string
  summary: string
  submittedAt: Date
  href: string
}

const JENIS_LABEL: Record<Jenis, string> = {
  jadwal: "Perubahan jadwal",
  berhenti: "Berhenti",
  cuti: "Cuti",
}

const JENIS_TONE: Record<Jenis, StatusTone> = {
  jadwal: "info",
  berhenti: "error",
  cuti: "warning",
}

const BASE = "/pengelola/les/jadwal"
const pengajuanColumn = createDataTableColumnHelper<Row>()

const columns = pengajuanColumn.columns([
  pengajuanColumn.accessor("jenis", {
    header: "Jenis",
    cell: ({ row }) => (
      <Badge tone={JENIS_TONE[row.original.jenis]}>
        {JENIS_LABEL[row.original.jenis]}
      </Badge>
    ),
  }),
  pengajuanColumn.accessor("student", {
    header: "Siswa",
    cell: ({ row }) => (
      <Link
        to={row.original.href}
        className="font-bold text-primary-text-primary hover:underline"
      >
        {row.original.student}
      </Link>
    ),
  }),
  pengajuanColumn.accessor("tutor", {
    header: "Tutor",
    cell: ({ row }) => row.original.tutor || "-",
  }),
  pengajuanColumn.accessor("summary", { header: "Ringkasan" }),
  pengajuanColumn.accessor("submittedAt", {
    header: "Diajukan",
    cell: ({ row }) => formatDayMonth(row.original.submittedAt),
  }),
])

function buildRows(
  data: ScheduleBoard | undefined,
  stops: StopRequest[]
): Row[] {
  const changes: Row[] = (data?.requests ?? []).map((r) => ({
    key: `jadwal:${r.id}`,
    id: r.id,
    jenis: "jadwal",
    student: r.studentName,
    tutor: r.tutor.name,
    summary: `${r.subject} · ${formatChangeTitle(r)}`,
    submittedAt: r.submittedAt,
    href: `${BASE}/pengajuan/${r.id}`,
  }))
  const stopRows: Row[] = stops.map((s) => ({
    key: `${s.type}:${s.id}`,
    id: s.id,
    jenis: s.type,
    student: s.studentName,
    tutor: s.tutorName ?? "",
    summary: stopPeriod(s),
    submittedAt: s.submittedAt,
    href: `/pengelola/pengajuan-berhenti/${s.id}`,
  }))
  return [...changes, ...stopRows]
}

function PengajuanPerubahanPanel({
  query,
}: {
  query: UseQueryResult<ScheduleBoard>
}) {
  const stops = useQuery(stopRequestsQuery("menunggu"))
  const [search, setSearch] = React.useState("")
  const [jenis, setJenis] = React.useState("")
  const rows = React.useMemo(
    () => buildRows(query.data, stops.data ?? []),
    [query.data, stops.data]
  )

  const needle = search.trim().toLowerCase()
  const filtered = rows.filter(
    (r) =>
      (!jenis || r.jenis === jenis) &&
      (!needle ||
        r.student.toLowerCase().includes(needle) ||
        r.tutor.toLowerCase().includes(needle) ||
        r.summary.toLowerCase().includes(needle))
  )
  const isFiltering = Boolean(needle || jenis)

  const filterValues: FilterValues = { jenis }

  return (
    <DataTable
      key={`${needle}:${jenis}`}
      columns={columns}
      data={filtered}
      getRowId={(r) => r.key}
      manualPagination={false}
      manualSorting={false}
      defaultPageSize={8}
      pageSizeOptions={[8, 16, 24, 48]}
      itemLabel="pengajuan"
      searchValue={search}
      onSearchChange={setSearch}
      searchPlaceholder="Cari nama siswa, tutor, atau ringkasan"
      filters={[
        {
          id: "jenis",
          label: "Jenis",
          options: (Object.keys(JENIS_LABEL) as Jenis[]).map((j) => ({
            value: j,
            label: JENIS_LABEL[j],
          })),
        },
      ]}
      filterValues={filterValues}
      onFilterChange={(values) =>
        setJenis(typeof values.jenis === "string" ? values.jenis : "")
      }
      filterTitle="Filter pengajuan"
      emptyState={
        <DataState
          state="empty"
          icon={isFiltering ? <SearchIcon /> : <RotateCwIcon />}
          title={
            isFiltering ? "Pengajuan tidak ditemukan" : "Tidak ada pengajuan"
          }
          description={
            isFiltering
              ? "Tidak ada pengajuan yang cocok dengan pencarian atau filter."
              : "Pengajuan perubahan jadwal dan berhenti/cuti dari wali akan muncul di sini."
          }
          action={
            isFiltering
              ? {
                  label: "Hapus pencarian & filter",
                  onClick: () => {
                    setSearch("")
                    setJenis("")
                  },
                }
              : undefined
          }
        />
      }
      renderListItem={(r) => (
        <ListItem
          key={r.key}
          title={`${r.student}${r.tutor ? ` × ${r.tutor}` : ""}`}
          description={`${JENIS_LABEL[r.jenis]} · ${r.summary} · ${formatDayMonth(r.submittedAt)}`}
          badge={<Badge tone={JENIS_TONE[r.jenis]}>{JENIS_LABEL[r.jenis]}</Badge>}
          chevron
          render={<Link to={r.href} />}
        />
      )}
    />
  )
}

export { PengajuanPerubahanPanel }
