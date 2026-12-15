import * as React from "react"
import { CalendarCheckIcon } from "lucide-react"

import { DataTable, ListItem, createDataTableColumnHelper } from "@/components"
import { useHonorSessionFilter } from "@/features/keuangan/hooks"
import { formatShortWeekdayDate, formatWeekdayDate } from "@/lib/format"
import type { TutorSession } from "@/types/presensi"

const column = createDataTableColumnHelper<TutorSession>()

const timeOf = (s: TutorSession) =>
  !s.record
    ? "Belum diisi"
    : s.record.held
      ? `${s.record.actualStart}–${s.record.actualEnd}`
      : "Tidak terlaksana"

function HonorSessionTable({ sessions }: { sessions: TutorSession[] }) {
  const data = React.useMemo(
    () =>
      sessions.slice().sort((a, b) => a.start.getTime() - b.start.getTime()),
    [sessions]
  )

  const columns = React.useMemo(
    () =>
      column.columns([
        column.accessor("start", {
          header: "Tanggal",
          cell: ({ row }) => formatShortWeekdayDate(row.original.start),
        }),
        column.accessor("subject", { header: "Mata pelajaran" }),
        column.accessor((s) => s.student.name, {
          id: "student",
          header: "Siswa",
        }),
        column.accessor((s) => timeOf(s), {
          id: "time",
          header: "Waktu tercatat",
          enableSorting: false,
        }),
      ]),
    []
  )

  const filter = useHonorSessionFilter(data)

  return (
    <DataTable
      columns={columns}
      data={filter.filtered}
      searchValue={filter.query}
      onSearchChange={filter.setQuery}
      searchPlaceholder="Cari mapel atau siswa"
      filters={filter.filters}
      filterValues={filter.values}
      onFilterChange={filter.setValues}
      filterTitle="Filter sesi"
      emptyTitle="Tidak ada sesi yang cocok"
      emptyDescription="Ubah kata kunci atau filter untuk melihat sesi lain."
      getRowId={(s) => s.id}
      manualPagination={false}
      manualSorting={false}
      defaultPageSize={10}
      pageSizeOptions={[10, 20, 30]}
      itemLabel="sesi"
      renderListItem={(s) => (
        <ListItem
          key={s.id}
          icon={<CalendarCheckIcon />}
          title={`${s.subject}, ${s.student.name}`}
          description={`${formatWeekdayDate(s.start)}, ${timeOf(s)}`}
        />
      )}
    />
  )
}

export { HonorSessionTable }
