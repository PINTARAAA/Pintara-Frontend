import * as React from "react"
import { useQuery } from "@tanstack/react-query"
import { SearchIcon, UsersIcon } from "lucide-react"
import { Link } from "react-router"

import {
  DataState,
  DataTable,
  DetailScreen,
  ListItem,
  createDataTableColumnHelper,
  type FilterValues,
} from "@/components"
import { LesSubnav } from "@/features/les/components"
import { matchingQueueQuery } from "@/features/pencocokan/api"
import { LEVELS } from "@/lib/data/data-master"
import { formatDaysAgo } from "@/lib/format"

/*
 * P3 · Pencocokan Tutor · Figma "Pencocokan / Daftar siswa" dan
 * "Pencocokan / Kosong".
 *
 * Siswa terverifikasi yang belum punya tutor (ketuk baris → pilih kandidat
 * tutor). Menu sendiri di sidebar desktop (submenu Operasional); mobile
 * membuka layar ini dari bottom navigation "Les" lalu sub-nav Pencocokan/
 * Penawaran/Jadwal.
 *
 * Tabel (desktop) / kartu (mobile) dengan pencarian nama & filter jenjang.
 * Sumber GET /pengelola/pencocokan mengembalikan array penuh, jadi pencarian,
 * filter, sorting, dan paginasi dikerjakan di klien.
 */
const pencocokanColumn = createDataTableColumnHelper<Row>()

type Row = {
  id: string
  name: string
  grade: string
  level: string
  subjects: string[]
  verifiedAt: Date
}

const columns = pencocokanColumn.columns([
  pencocokanColumn.accessor("name", {
    header: "Siswa",
    cell: ({ row }) => (
      <Link
        to={`/pengelola/les/pencocokan/${row.original.id}`}
        className="font-bold text-primary-text-primary hover:underline"
      >
        {row.original.name}
      </Link>
    ),
  }),
  pencocokanColumn.accessor("grade", {
    header: "Kelas",
    cell: ({ row }) => `Kelas ${row.original.grade} ${row.original.level}`,
  }),
  pencocokanColumn.accessor("subjects", {
    header: "Mata pelajaran",
    cell: ({ row }) => row.original.subjects.join(", "),
  }),
  pencocokanColumn.accessor("verifiedAt", {
    header: "Terverifikasi",
    cell: ({ row }) => formatDaysAgo(row.original.verifiedAt),
  }),
])

const toFilterPatch = (values: FilterValues) => {
  const str = (v: FilterValues[string]) => (typeof v === "string" ? v : "")
  return { jenjang: str(values.jenjang) }
}

function PencocokanPengelola() {
  const queue = useQuery(matchingQueueQuery())
  const [query, setQuery] = React.useState("")
  const [level, setLevel] = React.useState("")

  const rows = React.useMemo<Row[]>(
    () =>
      (queue.data ?? []).map((r) => ({
        id: r.id,
        name: r.student.name,
        grade: r.student.grade,
        level: r.student.level,
        subjects: r.needs.subjects,
        verifiedAt: r.verifiedAt ?? r.submittedAt,
      })),
    [queue.data]
  )

  const needle = query.trim().toLowerCase()
  const filtered = rows.filter(
    (r) =>
      (!level || r.level === level) &&
      (!needle ||
        r.name.toLowerCase().includes(needle) ||
        r.subjects.some((s) => s.toLowerCase().includes(needle)))
  )
  const isFiltering = Boolean(needle || level)

  const filterValues: FilterValues = { jenjang: level }

  return (
    <DetailScreen
      title="Pencocokan"
      backLabel={null}
      desktopHeader="page"
      desktopWidth="full"
      subheader={<LesSubnav />}
      desktopSubheader="hidden"
    >
      <p className="text-caption text-grayscale-text-caption leading-normal">
        Siswa terverifikasi yang belum punya tutor
      </p>
      <DataTable
        key={`${needle}:${level}`}
        columns={columns}
        data={filtered}
        getRowId={(r) => r.id}
        manualPagination={false}
        manualSorting={false}
        defaultPageSize={8}
        pageSizeOptions={[8, 16, 24, 48]}
        itemLabel="siswa"
        searchValue={query}
        onSearchChange={setQuery}
        searchPlaceholder="Cari nama siswa atau mata pelajaran"
        filters={[
          {
            id: "jenjang",
            label: "Jenjang",
            options: LEVELS.map((l) => ({ value: l, label: l })),
          },
        ]}
        filterValues={filterValues}
        onFilterChange={(values) => setLevel(toFilterPatch(values).jenjang)}
        filterTitle="Filter pencocokan"
        isLoading={queue.isPending}
        isError={queue.isError}
        onRetry={() => queue.refetch()}
        emptyState={
          <DataState
            state="empty"
            icon={isFiltering ? <SearchIcon /> : <UsersIcon />}
            title={
              isFiltering
                ? "Siswa tidak ditemukan"
                : "Semua siswa sudah punya tutor"
            }
            description={
              isFiltering
                ? "Tidak ada siswa yang cocok dengan pencarian atau filter."
                : "Siswa yang baru diverifikasi akan muncul di sini untuk dicocokkan."
            }
            action={
              isFiltering
                ? {
                    label: "Hapus pencarian & filter",
                    onClick: () => {
                      setQuery("")
                      setLevel("")
                    },
                  }
                : undefined
            }
          />
        }
        renderListItem={(r) => (
          <ListItem
            key={r.id}
            title={`${r.name} · Kelas ${r.grade} ${r.level}`}
            description={`${r.subjects.join(", ")} · terverifikasi ${formatDaysAgo(r.verifiedAt)}`}
            chevron
            render={<Link to={`/pengelola/les/pencocokan/${r.id}`} />}
          />
        )}
      />
    </DetailScreen>
  )
}

export { PencocokanPengelola }
