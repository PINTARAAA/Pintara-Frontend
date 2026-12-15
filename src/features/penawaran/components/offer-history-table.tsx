import * as React from "react"
import { Link } from "react-router"

import {
  DataTable,
  ListItem,
  StatusBadge,
  createDataTableColumnHelper,
} from "@/components"
import { declineLabel } from "@/features/penawaran/api"
import { useOfferHistoryFilter } from "@/features/penawaran/hooks"
import { formatDayMonth } from "@/lib/format"
import type { Offer } from "@/types/penawaran"

const column = createDataTableColumnHelper<Offer>()

const answeredOn = (o: Offer) => o.answeredAt ?? o.sentAt
const studentLabel = (o: Offer) =>
  `${o.student.name}, ${o.student.grade} ${o.student.level}`

function OfferHistoryTable({
  offers,
  basePath,
}: {
  offers: Offer[]
  basePath: string
}) {
  const filter = useOfferHistoryFilter(offers)

  const columns = React.useMemo(
    () =>
      column.columns([
        column.accessor((o) => answeredOn(o).getTime(), {
          id: "date",
          header: "Tanggal",
          cell: ({ row }) => (
            <Link
              to={`${basePath}/${row.original.id}`}
              className="font-bold text-primary-text-primary hover:underline"
            >
              {formatDayMonth(answeredOn(row.original))}
            </Link>
          ),
        }),
        column.accessor((o) => studentLabel(o), {
          id: "student",
          header: "Siswa",
        }),
        column.accessor((o) => o.subjects.join(", "), {
          id: "subjects",
          header: "Mata pelajaran",
          enableSorting: false,
        }),
        column.accessor("status", {
          header: "Status",
          enableSorting: false,
          cell: ({ row }) => (
            <StatusBadge
              category="penawaran_tutor"
              status={row.original.status}
            />
          ),
        }),
      ]),
    [basePath]
  )

  return (
    <DataTable
      columns={columns}
      data={filter.filtered}
      getRowId={(o) => o.id}
      searchValue={filter.query}
      onSearchChange={filter.setQuery}
      searchPlaceholder="Cari siswa atau mata pelajaran"
      filters={filter.filters}
      filterValues={filter.values}
      onFilterChange={filter.setValues}
      filterTitle="Filter penawaran"
      manualPagination={false}
      manualSorting={false}
      defaultPageSize={10}
      pageSizeOptions={[10, 20, 30]}
      itemLabel="penawaran"
      emptyTitle="Tidak ada penawaran yang cocok"
      emptyDescription="Ubah kata kunci atau filter untuk melihat penawaran lain."
      renderListItem={(o) => (
        <ListItem
          key={o.id}
          title={studentLabel(o)}
          description={[
            o.subjects.join(", "),
            formatDayMonth(answeredOn(o)),
            o.decline && declineLabel(o.decline.reason).toLowerCase(),
          ]
            .filter(Boolean)
            .join(", ")}
          badge={<StatusBadge category="penawaran_tutor" status={o.status} />}
          render={<Link to={`${basePath}/${o.id}`} />}
        />
      )}
    />
  )
}

export { OfferHistoryTable }
