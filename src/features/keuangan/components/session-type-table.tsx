import * as React from "react"
import { ClockIcon } from "lucide-react"
import { Link } from "react-router"

import {
  DataTable,
  ListItem,
  StatusBadge,
  createDataTableColumnHelper,
} from "@/components"
import { formatRupiah } from "@/lib/format"
import type { SessionType } from "@/types/master-data"

const column = createDataTableColumnHelper<SessionType>()
const detailPath = (type: SessionType) =>
  `/pengelola/laporan-keuangan/jenis-sesi/${type.id}`

function SessionTypeTable({ types }: { types: SessionType[] }) {
  const columns = React.useMemo(
    () =>
      column.columns([
        column.accessor("name", {
          header: "Jenis sesi",
          enableSorting: false,
          cell: ({ row }) => (
            <Link
              to={detailPath(row.original)}
              className="font-bold text-primary-text-primary hover:underline"
            >
              {row.original.name}
            </Link>
          ),
        }),
        column.accessor("durationMinutes", {
          header: "Durasi",
          enableSorting: false,
          cell: ({ row }) => `${row.original.durationMinutes} menit`,
        }),
        column.accessor("pricePerSession", {
          header: "Tarif per sesi",
          enableSorting: false,
          cell: ({ row }) => formatRupiah(row.original.pricePerSession),
        }),
        column.accessor("tutorHonorPerSession", {
          header: "Honor tutor",
          enableSorting: false,
          cell: ({ row }) => formatRupiah(row.original.tutorHonorPerSession),
        }),
        column.accessor("institutionFee", {
          header: "Kas LBB",
          enableSorting: false,
          cell: ({ row }) => formatRupiah(row.original.institutionFee),
        }),
        column.accessor("isActive", {
          header: "Status",
          enableSorting: false,
          cell: ({ row }) => (
            <StatusBadge
              category="akun"
              status={row.original.isActive ? "aktif" : "nonaktif"}
            />
          ),
        }),
      ]),
    []
  )

  return (
    <DataTable
      columns={columns}
      data={types}
      getRowId={(t) => t.id}
      manualPagination={false}
      manualSorting={false}
      defaultPageSize={10}
      itemLabel="jenis sesi"
      renderListItem={(type) => (
        <ListItem
          key={type.id}
          icon={<ClockIcon />}
          title={type.name}
          description={`${type.durationMinutes} menit, Tarif ${formatRupiah(type.pricePerSession)}, Honor tutor ${formatRupiah(type.tutorHonorPerSession)}, Kas LBB ${formatRupiah(type.institutionFee)}`}
          badge={
            type.isActive ? undefined : (
              <StatusBadge category="akun" status="nonaktif" />
            )
          }
          chevron
          render={<Link to={detailPath(type)} />}
        />
      )}
    />
  )
}

export { SessionTypeTable }
