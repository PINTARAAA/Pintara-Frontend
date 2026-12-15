import * as React from "react"
import { Link } from "react-router"

import {
  DataTable,
  ListItem,
  StatusBadge,
  createDataTableColumnHelper,
} from "@/components"
import { historyTopic, useHistorySearch } from "@/features/presensi/hooks"
import { sessionTitle } from "@/features/presensi/lib"
import { formatShortWeekdayDate, formatWeekdayDate } from "@/lib/format"
import type { TutorSession } from "@/types/presensi"

const column = createDataTableColumnHelper<TutorSession>()

const detailPath = (s: TutorSession) =>
  s.record ? `/tutor/presensi/status/${s.id}` : `/tutor/presensi/${s.id}`

const statusOf = (s: TutorSession) =>
  s.record ? s.record.validation : ("belum_dikumpulkan" as const)

function HistoryTable({ sessions }: { sessions: TutorSession[] }) {
  const columns = React.useMemo(
    () =>
      column.columns([
        column.accessor("start", {
          header: "Tanggal",
          cell: ({ row }) => (
            <Link
              to={detailPath(row.original)}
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
        column.accessor((s) => historyTopic(s), {
          id: "topic",
          header: "Materi",
          enableSorting: false,
        }),
        column.accessor((s) => statusOf(s), {
          id: "status",
          header: "Status",
          enableSorting: false,
          cell: ({ row }) => (
            <StatusBadge category="presensi" status={statusOf(row.original)} />
          ),
        }),
      ]),
    []
  )

  const search = useHistorySearch(sessions)

  return (
    <div className="flex flex-col gap-ns-xs">
      <p className="text-caption leading-normal text-grayscale-text-caption">
        {sessions.length} sesi les.
        <span className="hidden lg:inline">
          {" "}
          Pilih tanggal untuk melihat rincian presensi.
        </span>
      </p>
      <DataTable
        columns={columns}
        data={search.filtered}
        getRowId={(s) => s.id}
        manualPagination={false}
        manualSorting={false}
        defaultPageSize={10}
        pageSizeOptions={[10, 20, 30]}
        itemLabel="sesi"
        searchValue={search.query}
        onSearchChange={search.setQuery}
        searchPlaceholder="Cari mapel, siswa, atau materi"
        emptyTitle="Tidak ada sesi yang cocok"
        emptyDescription="Ubah kata kunci untuk melihat sesi lain."
        renderListItem={(s) => (
          <ListItem
            key={s.id}
            title={sessionTitle(s)}
            description={`${formatWeekdayDate(s.start)}, ${s.record ? historyTopic(s) : "belum diisi"}`}
            badge={<StatusBadge category="presensi" status={statusOf(s)} />}
            render={<Link to={detailPath(s)} />}
          />
        )}
      />
    </div>
  )
}

export { HistoryTable }
