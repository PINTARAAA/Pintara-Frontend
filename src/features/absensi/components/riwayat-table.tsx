import * as React from "react"
import { Link } from "react-router"

import { DataTable, ListItem, createDataTableColumnHelper } from "@/components"
import { useRiwayatFilter } from "@/features/absensi/hooks"
import { SessionStatusBadge } from "./session-status-badge"
import { firstName, formatShortWeekdayDate } from "@/lib/format"
import type { AttendanceSession } from "@/types/absensi"

const column = createDataTableColumnHelper<AttendanceSession>()

function RiwayatTable({
  items,
  showStudent,
  basePath = "/wali/absensi",
  toolbar = true,
  showSummary = true,
}: {
  items: AttendanceSession[]
  showStudent: boolean
  basePath?: string
  toolbar?: boolean
  showSummary?: boolean
}) {
  const columns = React.useMemo(
    () =>
      column.columns([
        column.accessor("start", {
          header: "Tanggal",
          cell: ({ row }) => (
            <Link
              to={`${basePath}/${row.original.id}`}
              className="font-bold text-primary-text-primary hover:underline"
            >
              {formatShortWeekdayDate(row.original.start)}
            </Link>
          ),
        }),
        column.accessor("subject", { header: "Mata pelajaran" }),
        ...(showStudent
          ? [
              column.accessor("studentName", {
                header: "Siswa",
                cell: ({ row }) => firstName(row.original.studentName),
              }),
            ]
          : []),
        column.accessor("topic", {
          header: "Topik",
          enableSorting: false,
          cell: ({ row }) =>
            row.original.cancelReason
              ? `Tidak terlaksana: ${row.original.cancelReason}`
              : row.original.topic,
        }),
        column.accessor("status", {
          header: "Status",
          enableSorting: false,
          cell: ({ row }) => <SessionStatusBadge session={row.original} />,
        }),
      ]),
    [showStudent, basePath]
  )

  const filter = useRiwayatFilter(items, showStudent)

  return (
    <div className="flex flex-col gap-ns-xs">
      {toolbar && showSummary && (
        <p className="text-caption leading-normal text-grayscale-text-caption">
          {filter.summary}
          <span className="hidden lg:inline">
            {" "}
            Pilih tanggal untuk melihat rincian sesi.
          </span>
        </p>
      )}
      <DataTable
        columns={columns}
        data={toolbar ? filter.filtered : items}
        getRowId={(session) => session.id}
        manualPagination={false}
        manualSorting={false}
        defaultPageSize={10}
        pageSizeOptions={[10, 20, 30]}
        itemLabel="sesi"
        {...(toolbar && {
          searchValue: filter.query,
          onSearchChange: filter.setQuery,
          searchPlaceholder: "Cari topik, mapel, atau siswa",
          filters: filter.filters,
          filterValues: filter.values,
          onFilterChange: filter.setValues,
          filterTitle: "Filter riwayat",
        })}
        emptyTitle="Tidak ada sesi yang cocok"
        emptyDescription="Ubah kata kunci atau filter untuk melihat sesi lain."
        renderListItem={(session) => (
          <ListItem
            key={session.id}
            title={`${session.subject} pada ${formatShortWeekdayDate(session.start)}`}
            description={`${showStudent ? `${firstName(session.studentName)} dengan ` : ""}${session.cancelReason ? `Tidak terlaksana: ${session.cancelReason}` : session.topic}`}
            badge={<SessionStatusBadge session={session} />}
            render={<Link to={`${basePath}/${session.id}`} />}
          />
        )}
      />
    </div>
  )
}

export { RiwayatTable }
