import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { format } from "date-fns"
import { id as localeId } from "date-fns/locale"
import { SearchIcon, UserIcon, UsersIcon } from "lucide-react"
import { Link } from "react-router"

import {
  DataTable,
  DetailScreen,
  StatusBadge,
  DataState,
  ListItem,
  createDataTableColumnHelper,
  type FilterValues,
} from "@/components"
import { studentsQuery } from "@/features/data-master/api"
import { STUDENT_SUBJECTS } from "@/lib/data/data-master"
import { useMasterFilter } from "@/features/data-master/hooks"
import type { StudentRow } from "@/types/data-master"
import { cn } from "@/lib/styles"

/*
 * P9 · Data Siswa · Figma "Data Siswa / Daftar".
 *
 * Toolbar Data Table: cari nama siswa/wali + filter (mata pelajaran · status)
 * dalam sheet → tabel (desktop) / daftar kartu (mobile) dengan paginasi.
 *
 * Tanpa tombol Tambah Siswa: data siswa hanya dibuat lewat pendaftaran wali
 * yang diverifikasi pengelola (P2), sehingga siswa selalu tertaut ke akun
 * walinya.
 *
 * Filter & pencarian diproses server (query BE). Paginasi & sorting masih di
 * klien karena `GET /pengelola/siswa` mengembalikan array penuh; saat BE
 * menambah page/limit/sort, cukup hapus `manualPagination`/`manualSorting`.
 *
 * Desktop (Figma "Data Siswa / Daftar (Desktop)"): Page header tanpa
 * tautan kembali.
 */
const shortTutor = (name: string) => name.split(" ").slice(0, 2).join(" ")

const studentColumn = createDataTableColumnHelper<StudentRow>()

const columns = studentColumn.columns([
  studentColumn.accessor("name", {
    header: "Siswa",
    cell: ({ row }) => (
      <Link
        to={`/pengelola/siswa/${row.original.id}`}
        className="font-bold text-primary-text-primary hover:underline"
      >
        {row.getValue("name")}
      </Link>
    ),
  }),
  studentColumn.accessor("grade", {
    header: "Kelas",
    cell: ({ row }) => `Kelas ${row.original.grade}`,
  }),
  studentColumn.accessor("subjects", {
    header: "Mata pelajaran",
    cell: ({ row }) => row.original.subjects.join(", "),
  }),
  studentColumn.accessor("tutorNames", {
    header: "Tutor",
    cell: ({ row }) =>
      row.original.tutorNames.length > 0
        ? row.original.tutorNames.map(shortTutor).join(", ")
        : "belum ada tutor",
  }),
  studentColumn.accessor("status", {
    header: "Status",
    cell: ({ row }) => {
      const s = row.original
      if (s.status === "nonaktif") {
        return (
          <div className="flex flex-col gap-ns-2xs">
            <StatusBadge category="akun" status="nonaktif" />
            {s.endedAt && (
              <span className="text-caption text-grayscale-text-caption">
                selesai {format(s.endedAt, "MMM yyyy", { locale: localeId })}
              </span>
            )}
          </div>
        )
      }
      return <StatusBadge category="akun" status="aktif" />
    },
  }),
])

const toFilterPatch = (values: FilterValues) => {
  const str = (v: FilterValues[string]) => (typeof v === "string" ? v : "")
  return {
    mapel: str(values.mapel),
    status: str(values.status),
  }
}

/* Ringkasan satu baris untuk kartu mobile */
function describe(s: StudentRow) {
  const grade = `Kelas ${s.grade}`
  if (s.status === "nonaktif") {
    return [
      grade,
      s.endedAt
        ? `selesai ${format(s.endedAt, "MMM yyyy", { locale: localeId })}`
        : "nonaktif",
    ].join(" · ")
  }
  return [
    grade,
    s.subjects.join(", "),
    s.tutorNames.length > 0
      ? s.tutorNames.map(shortTutor).join(", ")
      : "belum ada tutor",
  ].join(" · ")
}

function DataSiswa() {
  const { filter, update, reset, filtered } = useMasterFilter()
  const query = useQuery({
    ...studentsQuery(filter),
    placeholderData: keepPreviousData,
  })

  const rows = query.data ?? []
  const filterValues: FilterValues = {
    mapel: filter.subject ?? "",
    status: filter.status ?? "",
  }

  return (
    <DetailScreen
      title="Data Siswa"
      backLabel={null}
      desktopHeader="page"
      desktopWidth="wide"
    >
      <div
        aria-busy={query.isPlaceholderData}
        className={cn(
          "flex flex-col transition-opacity",
          query.isPlaceholderData && "opacity-60"
        )}
      >
        <DataTable
          columns={columns}
          data={rows}
          getRowId={(s) => s.id}
          manualPagination={false}
          manualSorting={false}
          defaultPageSize={8}
          pageSizeOptions={[8, 16, 24, 48]}
          itemLabel="siswa"
          searchValue={filter.query ?? ""}
          onSearchChange={(q) => update({ q })}
          searchPlaceholder="Cari nama siswa atau wali"
          filters={[
            {
              id: "mapel",
              label: "Mata pelajaran",
              options: STUDENT_SUBJECTS.map((s) => ({ value: s, label: s })),
            },
            {
              id: "status",
              label: "Status",
              options: [
                { value: "aktif", label: "Aktif" },
                { value: "nonaktif", label: "Nonaktif" },
              ],
            },
          ]}
          filterValues={filterValues}
          onFilterChange={(values) => update(toFilterPatch(values))}
          filterTitle="Filter siswa"
          isLoading={query.isPending}
          isError={query.isError}
          onRetry={() => query.refetch()}
          emptyState={
            <DataState
              state="empty"
              icon={filtered ? <SearchIcon /> : <UsersIcon />}
              title={filtered ? "Siswa tidak ditemukan" : "Belum ada siswa"}
              description={
                filtered
                  ? "Tidak ada siswa yang cocok dengan pencarian atau filter."
                  : "Siswa dari pendaftaran yang terverifikasi akan muncul di sini."
              }
              action={
                filtered
                  ? { label: "Hapus pencarian & filter", onClick: reset }
                  : undefined
              }
            />
          }
          renderListItem={(s) => (
            <ListItem
              key={s.id}
              icon={<UserIcon />}
              title={s.name}
              description={describe(s)}
              badge={
                s.status === "nonaktif" ? (
                  <StatusBadge category="akun" status="nonaktif" />
                ) : undefined
              }
              chevron
              render={<Link to={`/pengelola/siswa/${s.id}`} />}
            />
          )}
        />
      </div>
    </DetailScreen>
  )
}

export { DataSiswa }
