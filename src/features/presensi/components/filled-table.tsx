import * as React from "react"
import { Link } from "react-router"

import {
  DataTable,
  ListItem,
  StatusBadge,
  createDataTableColumnHelper,
} from "@/components"
import { useFilledFilter } from "@/features/presensi/hooks"
import { sessionTitle } from "@/features/presensi/lib"
import { formatShortWeekdayDate, formatWeekdayDate } from "@/lib/format"
import type { TutorSession } from "@/types/presensi"

const column = createDataTableColumnHelper<TutorSession>()

function FilledTable({ items }: { items: TutorSession[] }) {
  const columns = React.useMemo(
    () =>
      column.columns([
        column.accessor("start", {
          header: "Tanggal",
          cell: ({ row }) => (
            <Link
              to={`/tutor/presensi/status/${row.original.id}`}
              className="font-bold text-primary-text-primary hover:underline"
            >
              {formatShortWeekdayDate(row.original.start)}
            </Link>
          ),
        }),
        column.accessor("subject", { header: "Mata pelajaran" }),
        column.accessor((s) => s.student.name, {
          id: "student",
          header: "Siswa",
        }),
        column.accessor((s) => s.record?.validation ?? "", {
          id: "status",
          header: "Status",
          enableSorting: false,
          cell: ({ row }) =>
            row.original.record && (
              <StatusBadge
                category="presensi"
                status={row.original.record.validation}
              />
            ),
        }),
      ]),
    []
  )

  const filter = useFilledFilter(items)

  return (
    <DataTable
      columns={columns}
      data={filter.filtered}
      getRowId={(session) => session.id}
      manualPagination={false}
      manualSorting={false}
      defaultPageSize={10}
      pageSizeOptions={[10, 20, 30]}
      itemLabel="presensi"
      searchValue={filter.query}
      onSearchChange={filter.setQuery}
      searchPlaceholder="Cari mapel atau siswa"
      filters={filter.filters}
      filterValues={filter.values}
      onFilterChange={filter.setValues}
      filterTitle="Filter presensi"
      emptyTitle="Tidak ada presensi yang cocok"
      emptyDescription="Ubah kata kunci atau filter untuk melihat presensi lain."
      renderListItem={(s) => (
        <ListItem
          key={s.id}
          title={sessionTitle(s)}
          description={formatWeekdayDate(s.start)}
          badge={
            s.record && (
              <StatusBadge category="presensi" status={s.record.validation} />
            )
          }
          render={<Link to={`/tutor/presensi/status/${s.id}`} />}
        />
      )}
    />
  )
}

export { FilledTable }
