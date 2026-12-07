import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { GraduationCapIcon, SearchIcon, UserIcon } from "lucide-react"
import { Link, useNavigate } from "react-router"

import {
  DataTable,
  DetailScreen,
  StatusBadge,
  DataState,
  ListItem,
  createDataTableColumnHelper,
  type FilterValues,
} from "@/components"
import { formatLevels, tutorsQuery } from "@/features/data-master/api"
import { DISTRICTS, TUTOR_SUBJECTS } from "@/lib/data/data-master"
import { formatRupiah } from "@/lib/format"
import { useMasterFilter } from "@/features/data-master/hooks"
import type { TutorRow } from "@/types/data-master"
import { cn } from "@/lib/styles"

/*
 * P9 · Data Tutor · Figma "Data Tutor / Daftar".
 *
 * Toolbar Data Table: cari nama + filter (mata pelajaran · lokasi · status)
 * dalam sheet → tabel (desktop) / daftar kartu (mobile) dengan paginasi.
 * Tombol + → Tambah Tutor.
 *
 * Filter & pencarian diproses server (query BE). Paginasi & sorting masih di
 * klien karena `GET /pengelola/tutor` mengembalikan array penuh; saat BE
 * menambah page/limit/sort, cukup hapus `manualPagination`/`manualSorting`.
 *
 * Desktop (Figma "Data Tutor / Daftar (Desktop)"): Page header tanpa
 * tautan kembali dengan tombol Tambah Tutor.
 */
const tutorColumn = createDataTableColumnHelper<TutorRow>()

const columns = tutorColumn.columns([
  tutorColumn.accessor("name", {
    header: "Tutor",
    cell: ({ row }) => (
      <Link
        to={`/pengelola/tutor/${row.original.id}`}
        className="font-bold text-primary-text-primary hover:underline"
      >
        {row.getValue("name")}
      </Link>
    ),
  }),
  tutorColumn.accessor("subjects", {
    header: "Mata pelajaran",
    cell: ({ row }) => row.original.subjects.join(", "),
  }),
  tutorColumn.accessor("levels", {
    header: "Jenjang",
    cell: ({ row }) => formatLevels(row.original.levels),
  }),
  tutorColumn.accessor("district", { header: "Kecamatan" }),
  tutorColumn.accessor("rate", {
    header: "Tarif",
    cell: ({ row }) => {
      const rate = row.original.rate
      return rate === null ? (
        <span className="text-grayscale-text-negative">Belum diatur</span>
      ) : (
        formatRupiah(rate)
      )
    },
  }),
  tutorColumn.accessor("status", {
    header: "Status",
    cell: ({ row }) => (
      <StatusBadge category="akun" status={row.original.status} />
    ),
  }),
])

/* Nilai filter dipetakan ke URL lewat useMasterFilter */
const toFilterPatch = (values: FilterValues) => {
  const str = (v: FilterValues[string]) => (typeof v === "string" ? v : "")
  return {
    mapel: str(values.mapel),
    lokasi: str(values.lokasi),
    status: str(values.status),
  }
}

function DataTutor() {
  const navigate = useNavigate()
  const { filter, update, reset, filtered } = useMasterFilter()
  const query = useQuery({
    ...tutorsQuery(filter),
    placeholderData: keepPreviousData,
  })

  const rows = query.data ?? []
  const filterValues: FilterValues = {
    mapel: filter.subject ?? "",
    lokasi: filter.district ?? "",
    status: filter.status ?? "",
  }

  return (
    <DetailScreen
      title="Data Tutor"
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
          getRowId={(t) => t.id}
          manualPagination={false}
          manualSorting={false}
          defaultPageSize={8}
          pageSizeOptions={[8, 16, 24, 48]}
          itemLabel="tutor"
          searchValue={filter.query ?? ""}
          onSearchChange={(q) => update({ q })}
          searchPlaceholder="Cari nama tutor"
          filters={[
            {
              id: "mapel",
              label: "Mata pelajaran",
              options: TUTOR_SUBJECTS.map((s) => ({ value: s, label: s })),
            },
            {
              id: "lokasi",
              label: "Lokasi",
              options: DISTRICTS.map((d) => ({
                value: d,
                label: `Kec. ${d}`,
              })),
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
          filterTitle="Filter tutor"
          onAdd={() => navigate("/pengelola/tutor/tambah")}
          addLabel="Tambah Tutor"
          isLoading={query.isPending}
          isError={query.isError}
          onRetry={() => query.refetch()}
          emptyState={
            <DataState
              state="empty"
              icon={filtered ? <SearchIcon /> : <GraduationCapIcon />}
              title={filtered ? "Tutor tidak ditemukan" : "Belum ada tutor"}
              description={
                filtered
                  ? "Tidak ada tutor yang cocok dengan pencarian atau filter."
                  : "Tutor yang Anda tambahkan akan muncul di sini."
              }
              action={
                filtered
                  ? { label: "Hapus pencarian & filter", onClick: reset }
                  : {
                      label: "Tambah tutor",
                      onClick: () => navigate("/pengelola/tutor/tambah"),
                    }
              }
            />
          }
          renderListItem={(t) => (
            <ListItem
              key={t.id}
              icon={<UserIcon />}
              title={t.name}
              description={[
                t.subjects.join(", "),
                formatLevels(t.levels),
                t.district,
                ...(t.rate === null ? ["tarif belum diatur"] : []),
              ].join(" · ")}
              badge={
                t.status === "nonaktif" ? (
                  <StatusBadge category="akun" status="nonaktif" />
                ) : undefined
              }
              chevron
              render={<Link to={`/pengelola/tutor/${t.id}`} />}
            />
          )}
        />
      </div>
    </DetailScreen>
  )
}

export { DataTutor }
