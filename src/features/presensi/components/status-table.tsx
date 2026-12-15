import * as React from "react"
import { ClipboardCheckIcon } from "lucide-react"
import { format } from "date-fns"
import { Link } from "react-router"

import {
  DataTable,
  ListItem,
  StatusBadge,
  createDataTableColumnHelper,
} from "@/components"
import { sessionTitle } from "@/features/presensi/lib"
import {
  formatDayMonth,
  formatShortWeekdayDate,
  formatWeekdayDate,
} from "@/lib/format"
import { useStatusFilter, type StatusRow } from "@/features/presensi/hooks"

export type { StatusRow }

const column = createDataTableColumnHelper<StatusRow>()

const shorten = (text: string, words = 5) => {
  const parts = text.replace(/[.”"]+$/, "").split(/\s+/)
  return parts.length > words
    ? `${parts
        .slice(0, words)
        .join(" ")
        .replace(/[,;:]$/, "")}…`
    : parts.join(" ")
}

const detailPath = ({ session, status }: StatusRow) =>
  status === "belum_dikumpulkan"
    ? `/tutor/presensi/${session.id}`
    : `/tutor/presensi/status/${session.id}`

function note({ session: s, status }: StatusRow) {
  const day = formatWeekdayDate(s.start)
  if (status === "keberatan")
    return `${day}, "${shorten(s.record?.objection?.reason ?? "")}"`
  if (status === "sudah_divalidasi" || status === "belum_dikumpulkan")
    return day
  if (s.record?.held === false) return `${day}, tidak terlaksana`
  return `${day}, diisi ${formatDayMonth(s.record!.submittedAt)}, ${format(s.record!.submittedAt, "HH.mm")}`
}

function StatusTable({
  rows,
  description,
  pageSize = 5,
}: {
  rows: StatusRow[]
  description: string
  pageSize?: number
}) {
  const columns = React.useMemo(
    () =>
      column.columns([
        column.accessor((row) => row.session.start, {
          id: "start",
          header: "Tanggal",
          cell: ({ row }) => (
            <Link
              to={detailPath(row.original)}
              className="font-bold text-primary-text-primary hover:underline"
            >
              {formatShortWeekdayDate(row.original.session.start)}
            </Link>
          ),
        }),
        column.accessor((row) => row.session.subject, {
          id: "subject",
          header: "Mata pelajaran",
        }),
        column.accessor((row) => row.session.student.name, {
          id: "student",
          header: "Siswa",
        }),
        column.accessor("status", {
          header: "Status",
          enableSorting: false,
          cell: ({ row }) => (
            <StatusBadge category="presensi" status={row.original.status} />
          ),
        }),
      ]),
    []
  )

  const filter = useStatusFilter(rows)

  return (
    <div className="flex flex-col gap-ns-xs">
      <p className="text-caption leading-normal text-grayscale-text-caption">
        {description}
      </p>
      <DataTable
        columns={columns}
        data={filter.filtered}
        searchValue={filter.query}
        onSearchChange={filter.setQuery}
        searchPlaceholder="Cari mapel atau siswa"
        filters={filter.filters}
        filterValues={filter.values}
        onFilterChange={filter.setValues}
        filterTitle="Filter presensi"
        emptyTitle="Tidak ada presensi yang cocok"
        emptyDescription="Ubah kata kunci atau filter untuk melihat presensi lain."
        getRowId={(row) => row.session.id}
        manualPagination={false}
        manualSorting={false}
        defaultPageSize={pageSize}
        pageSizeOptions={[5, 10, 20]}
        itemLabel="presensi"
        renderListItem={(row) => (
          <ListItem
            key={row.session.id}
            icon={<ClipboardCheckIcon />}
            title={sessionTitle(row.session)}
            description={note(row)}
            badge={<StatusBadge category="presensi" status={row.status} />}
            chevron
            render={<Link to={detailPath(row)} />}
          />
        )}
      />
    </div>
  )
}

export { StatusTable }
