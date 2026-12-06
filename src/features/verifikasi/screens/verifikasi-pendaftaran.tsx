import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { SearchIcon, UserIcon, UserPlusIcon } from "lucide-react"
import { Link } from "react-router"

import {
  DataTable,
  DataState,
  DetailScreen,
  ListItem,
  StatusBadge,
  createDataTableColumnHelper,
  type FilterValues,
} from "@/components"
import { PendaftaranSubnav } from "@/features/verifikasi/components"
import { usePendaftaranFilter } from "@/features/verifikasi/hooks"
import { gradeLabel, registrationsQuery } from "@/features/verifikasi/api"
import { formatDate, formatDaysAgo } from "@/lib/format"
import type {
  Level,
  PengelolaRegistration,
  RegistrationStatus,
} from "@/types/verifikasi"
import { cn } from "@/lib/styles"

/*
 * P2 · Verifikasi Pendaftaran (submenu Pendaftaran) · Figma "Verifikasi
 * Pendaftaran / Daftar".
 *
 * Satu tabel semua status (kolom Status), bukan tab status. Toolbar Data
 * Table: cari nama siswa/wali + filter Status · Jenjang dalam sheet.
 * Status tetap bisa difilter karena BE mengembalikan semua pendaftaran bila
 * `status` tidak dikirim (lihat .docs/backend-pendaftaran-semua-status.md).
 * Ketuk baris → detail verifikasi.
 *
 * Desktop (Figma "… / Daftar (Desktop)"): Page header "Pendaftaran" tanpa
 * tautan kembali; submenu Pendaftaran · Konsultasi ada di sidebar.
 */
const STATUS_OPTIONS: { value: RegistrationStatus; label: string }[] = [
  { value: "menunggu_verifikasi", label: "Menunggu" },
  { value: "terverifikasi", label: "Terverifikasi" },
  { value: "ditolak", label: "Ditolak" },
]
const LEVELS: Level[] = ["SD", "SMP", "SMA"]

const registrationColumn = createDataTableColumnHelper<PengelolaRegistration>()

const columns = registrationColumn.columns([
  registrationColumn.accessor((r) => r.student.name, {
    id: "student",
    header: "Siswa",
    cell: ({ row }) => (
      <Link
        to={`/pengelola/pendaftaran/${row.original.id}`}
        className="font-bold text-primary-text-primary hover:underline"
      >
        {row.original.student.name}
      </Link>
    ),
  }),
  registrationColumn.accessor((r) => gradeLabel(r.student), {
    id: "grade",
    header: "Jenjang",
    cell: ({ row }) => gradeLabel(row.original.student),
  }),
  registrationColumn.accessor((r) => r.needs.subjects.join(", "), {
    id: "subjects",
    header: "Mata pelajaran",
    cell: ({ row }) => row.original.needs.subjects.join(", "),
  }),
  registrationColumn.accessor((r) => r.parent.name, {
    id: "parent",
    header: "Wali",
    cell: ({ row }) => row.original.parent.name,
  }),
  registrationColumn.accessor((r) => r.submittedAt, {
    id: "submittedAt",
    header: "Dikirim",
    cell: ({ row }) => {
      const r = row.original
      const when =
        r.status === "terverifikasi" && r.verifiedAt
          ? `diverifikasi ${formatDaysAgo(r.verifiedAt)}`
          : r.status === "ditolak" && r.rejection
            ? `ditolak ${formatDaysAgo(r.rejection.at)}`
            : formatDaysAgo(r.submittedAt)
      return (
        <div className="flex flex-col gap-ns-2xs">
          <span>{formatDate(r.submittedAt)}</span>
          <span className="text-caption text-grayscale-text-caption">
            {when}
          </span>
        </div>
      )
    },
  }),
  registrationColumn.accessor((r) => r.status, {
    id: "status",
    header: "Status",
    cell: ({ row }) => (
      <StatusBadge category="pendaftaran" status={row.original.status} />
    ),
  }),
])

const toFilterPatch = (values: FilterValues) => {
  const str = (v: FilterValues[string]) => (typeof v === "string" ? v : "")
  return {
    jenjang: str(values.jenjang),
    status: str(values.status),
  }
}

/* Ringkasan satu baris untuk kartu mobile */
function describe(r: PengelolaRegistration) {
  const when =
    r.status === "terverifikasi" && r.verifiedAt
      ? `diverifikasi ${formatDaysAgo(r.verifiedAt)}`
      : r.status === "ditolak" && r.rejection
        ? `ditolak ${formatDaysAgo(r.rejection.at)}`
        : formatDaysAgo(r.submittedAt)
  return [
    gradeLabel(r.student),
    r.needs.subjects.join(", "),
    `Wali: ${r.parent.name}`,
    when,
  ].join(" · ")
}

function VerifikasiPendaftaran() {
  const { filter, update, reset, filtered } = usePendaftaranFilter()

  const list = useQuery({
    ...registrationsQuery({ query: filter.query, level: filter.level }),
    placeholderData: keepPreviousData,
  })

  /* Filter status diterapkan di klien: daftar memuat semua status */
  const rows = (list.data?.items ?? []).filter(
    (r) => !filter.status || r.status === filter.status
  )
  const counts = list.data?.counts

  const filterValues: FilterValues = {
    jenjang: filter.level ?? "",
    status: filter.status ?? "",
  }

  return (
    <DetailScreen
      title="Pendaftaran"
      backLabel={null}
      desktopHeader="page"
      desktopWidth="wide"
      subheader={<PendaftaranSubnav />}
      desktopSubheader="hidden"
    >
      <div
        aria-busy={list.isPlaceholderData}
        className={cn(
          "flex flex-col transition-opacity",
          list.isPlaceholderData && "opacity-60"
        )}
      >
        <DataTable
          columns={columns}
          data={rows}
          getRowId={(r) => r.id}
          manualPagination={false}
          manualSorting={false}
          defaultPageSize={8}
          pageSizeOptions={[8, 16, 24, 48]}
          itemLabel="pendaftaran"
          searchValue={filter.query}
          onSearchChange={(q) => update({ q })}
          searchPlaceholder="Cari nama siswa atau wali"
          filters={[
            {
              id: "status",
              label: "Status",
              options: STATUS_OPTIONS.map((s) => ({
                value: s.value,
                label:
                  counts && counts[s.value] > 0
                    ? `${s.label} (${counts[s.value]})`
                    : s.label,
              })),
            },
            {
              id: "jenjang",
              label: "Jenjang",
              options: LEVELS.map((l) => ({ value: l, label: l })),
            },
          ]}
          filterValues={filterValues}
          onFilterChange={(values) => update(toFilterPatch(values))}
          filterTitle="Filter pendaftaran"
          isLoading={list.isPending}
          isError={list.isError}
          onRetry={() => list.refetch()}
          emptyState={
            <DataState
              state="empty"
              icon={filtered ? <SearchIcon /> : <UserPlusIcon />}
              title={
                filtered
                  ? "Pendaftaran tidak ditemukan"
                  : "Belum ada pendaftaran"
              }
              description={
                filtered
                  ? "Tidak ada pendaftaran yang cocok dengan pencarian atau filter."
                  : "Pendaftaran baru dari wali murid akan muncul di sini."
              }
              action={
                filtered
                  ? { label: "Hapus pencarian & filter", onClick: reset }
                  : undefined
              }
            />
          }
          renderListItem={(r) => (
            <ListItem
              key={r.id}
              icon={<UserIcon />}
              title={r.student.name}
              description={describe(r)}
              badge={<StatusBadge category="pendaftaran" status={r.status} />}
              chevron
              render={<Link to={`/pengelola/pendaftaran/${r.id}`} />}
            />
          )}
        />
      </div>
    </DetailScreen>
  )
}

export { VerifikasiPendaftaran }
