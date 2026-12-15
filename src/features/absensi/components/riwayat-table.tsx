import * as React from "react"
import { Link } from "react-router"

import {
  DataTable,
  ListItem,
  StatusBadge,
  createDataTableColumnHelper,
} from "@/components"
import { firstName, formatShortWeekdayDate } from "@/lib/format"
import type { AttendanceSession } from "@/types/absensi"

const column = createDataTableColumnHelper<AttendanceSession>()

function RiwayatTable({
  items,
  showStudent,
}: {
  items: AttendanceSession[]
  showStudent: boolean
}) {
  const columns = React.useMemo(
    () =>
      column.columns([
        column.accessor("start", {
          header: "Tanggal",
          cell: ({ row }) => (
            <Link
              to={`/wali/absensi/${row.original.id}`}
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
        column.accessor("topic", { header: "Topik", enableSorting: false }),
        column.accessor("status", {
          header: "Status",
          enableSorting: false,
          cell: ({ row }) => (
            <StatusBadge category="presensi" status={row.original.status} />
          ),
        }),
      ]),
    [showStudent]
  )

  return (
    <DataTable
      columns={columns}
      data={items}
      getRowId={(session) => session.id}
      manualPagination={false}
      manualSorting={false}
      defaultPageSize={8}
      pageSizeOptions={[8, 16, 24]}
      itemLabel="sesi"
      renderListItem={(session) => (
        <ListItem
          key={session.id}
          title={`${session.subject} pada ${formatShortWeekdayDate(session.start)}`}
          description={`${showStudent ? `${firstName(session.studentName)} dengan ` : ""}${session.topic}`}
          badge={<StatusBadge category="presensi" status={session.status} />}
          render={<Link to={`/wali/absensi/${session.id}`} />}
        />
      )}
    />
  )
}

export { RiwayatTable }
