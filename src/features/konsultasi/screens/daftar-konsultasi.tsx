import { useQuery } from "@tanstack/react-query"
import { MessageCircleIcon, SearchIcon } from "lucide-react"
import { Link } from "react-router"

import {
  DataState,
  DataTable,
  DetailScreen,
  ListItem,
  StatusBadge,
  createDataTableColumnHelper,
  type FilterValues,
} from "@/components"
import { PendaftaranSubnav } from "@/features/verifikasi/components"
import { useKonsultasiFilter } from "@/features/konsultasi/hooks"
import {
  CONSULTATION_TABS,
  consultationsQuery,
  needsSummary,
} from "@/features/konsultasi/api"
import { formatDate, formatDaysAgo, formatPhone } from "@/lib/format"
import type { Consultation, ConsultationStatus } from "@/types/konsultasi"

/*
 * P2b · Konsultasi Calon Wali (temuan #44) · submenu Pendaftaran.
 * Belum ada frame Figma; pola mengikuti Data Tutor / Data Siswa.
 *
 * Permintaan dari formulir konsultasi landing page dalam satu tabel semua
 * status (kolom Status), bukan tab status. Toolbar Data Table: cari nama/
 * WhatsApp/email/kecamatan + filter Status. Ketuk baris → detail.
 * Submenu Pendaftaran · Konsultasi ada di sidebar desktop; mobile memakai
 * sub-nav di dalam layar.
 */
const STATUS_OPTIONS: { value: ConsultationStatus; label: string }[] =
  CONSULTATION_TABS

const consultationColumn = createDataTableColumnHelper<Consultation>()

const columns = consultationColumn.columns([
  consultationColumn.accessor((c) => c.parentName, {
    id: "parentName",
    header: "Calon wali",
    cell: ({ row }) => (
      <Link
        to={`/pengelola/konsultasi/${row.original.id}`}
        className="font-bold text-primary-text-primary hover:underline"
      >
        {row.original.parentName}
      </Link>
    ),
  }),
  consultationColumn.accessor((c) => c.whatsapp, {
    id: "whatsapp",
    header: "WhatsApp",
    cell: ({ row }) => formatPhone(row.original.whatsapp),
  }),
  consultationColumn.accessor((c) => c.email, {
    id: "email",
    header: "Email",
    cell: ({ row }) =>
      row.original.email ? (
        <span className="break-all">{row.original.email}</span>
      ) : (
        <span className="text-grayscale-text-caption">Belum diisi</span>
      ),
  }),
  consultationColumn.accessor((c) => needsSummary(c), {
    id: "needs",
    header: "Kebutuhan",
    cell: ({ row }) => needsSummary(row.original) || "-",
  }),
  consultationColumn.accessor((c) => c.district, {
    id: "district",
    header: "Kecamatan",
    cell: ({ row }) => row.original.district || "-",
  }),
  consultationColumn.accessor((c) => c.createdAt, {
    id: "createdAt",
    header: "Masuk",
    cell: ({ row }) => (
      <div className="flex flex-col gap-ns-2xs">
        <span>{formatDate(row.original.createdAt)}</span>
        <span className="text-caption text-grayscale-text-caption">
          {formatDaysAgo(row.original.createdAt)}
        </span>
      </div>
    ),
  }),
  consultationColumn.accessor((c) => c.status, {
    id: "status",
    header: "Status",
    cell: ({ row }) => (
      <StatusBadge category="konsultasi" status={row.original.status} />
    ),
  }),
])

const toFilterPatch = (values: FilterValues) => {
  const str = (v: FilterValues[string]) => (typeof v === "string" ? v : "")
  return { status: str(values.status) }
}

/* Pencarian mencakup nama wali, WhatsApp, email, dan kecamatan */
function matches(c: Consultation, query: string) {
  const q = query.trim().toLowerCase()
  if (!q) return true
  return [c.parentName, c.whatsapp, c.email, c.district].some((field) =>
    field.toLowerCase().includes(q)
  )
}

function DaftarKonsultasi() {
  const { filter, update, reset, filtered } = useKonsultasiFilter()
  const list = useQuery(consultationsQuery())

  const all = list.data ?? []
  const rows = all
    .filter((c) => !filter.status || c.status === filter.status)
    .filter((c) => matches(c, filter.query))

  const countOf = (status: ConsultationStatus) =>
    all.filter((c) => c.status === status).length

  const filterValues: FilterValues = { status: filter.status ?? "" }

  return (
    <DetailScreen
      title="Konsultasi"
      backLabel={null}
      desktopHeader="page"
      desktopWidth="wide"
      subheader={<PendaftaranSubnav />}
      desktopSubheader="hidden"
    >
      <DataTable
        columns={columns}
        data={rows}
        getRowId={(c) => c.id}
        manualPagination={false}
        manualSorting={false}
        defaultPageSize={8}
        pageSizeOptions={[8, 16, 24, 48]}
        itemLabel="konsultasi"
        searchValue={filter.query}
        onSearchChange={(q) => update({ q })}
        searchPlaceholder="Cari nama, WhatsApp, email, atau kecamatan"
        filters={[
          {
            id: "status",
            label: "Status",
            options: STATUS_OPTIONS.map((s) => ({
              value: s.value,
              label: countOf(s.value) > 0 ? `${s.label} (${countOf(s.value)})` : s.label,
            })),
          },
        ]}
        filterValues={filterValues}
        onFilterChange={(values) => update(toFilterPatch(values))}
        filterTitle="Filter konsultasi"
        isLoading={list.isPending}
        isError={list.isError}
        onRetry={() => list.refetch()}
        emptyState={
          <DataState
            state="empty"
            icon={filtered ? <SearchIcon /> : <MessageCircleIcon />}
            title={
              filtered
                ? "Konsultasi tidak ditemukan"
                : "Belum ada konsultasi"
            }
            description={
              filtered
                ? "Tidak ada konsultasi yang cocok dengan pencarian atau filter."
                : "Permintaan dari formulir konsultasi di landing page akan muncul di sini."
            }
            action={
              filtered
                ? { label: "Hapus pencarian & filter", onClick: reset }
                : undefined
            }
          />
        }
        renderListItem={(c) => (
          <ListItem
            key={c.id}
            icon={<MessageCircleIcon />}
            title={c.parentName}
            description={[
              needsSummary(c) || "Kebutuhan belum diisi",
              formatDaysAgo(c.createdAt),
            ].join(" · ")}
            badge={<StatusBadge category="konsultasi" status={c.status} />}
            chevron
            render={<Link to={`/pengelola/konsultasi/${c.id}`} />}
          />
        )}
      />
    </DetailScreen>
  )
}

export { DaftarKonsultasi }
