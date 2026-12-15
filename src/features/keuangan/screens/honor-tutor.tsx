import * as React from "react"
import { useQuery } from "@tanstack/react-query"
import { format } from "date-fns"
import { id as localeId } from "date-fns/locale"
import { WalletIcon } from "lucide-react"
import { Link } from "react-router"

import {
  DataTable,
  DetailScreen,
  Badge,
  DataState,
  ListItem,
  StatusBadge,
  createDataTableColumnHelper,
} from "@/components"
import { tutorHonorsQuery } from "@/features/keuangan/api"
import { needsConfirmation, summarizeHonors } from "@/features/keuangan/lib"
import { formatRupiah, parseMonth } from "@/lib/format"
import type { TutorHonorSummary } from "@/types/keuangan"

const column = createDataTableColumnHelper<TutorHonorSummary>()

const monthLabel = (value: string) => {
  const date = parseMonth(value)
  return date ? format(date, "MMMM yyyy", { locale: localeId }) : value
}

const statusBadge = (h: TutorHonorSummary) =>
  needsConfirmation(h) ? (
    <Badge tone="warning">Perlu konfirmasi</Badge>
  ) : (
    <StatusBadge category="pembayaran" status={h.status} />
  )

const description = (h: TutorHonorSummary) =>
  [
    `${h.sessions} sesi, ${formatRupiah(h.total)}`,
    h.status === "sebagian" && `dibayar ${formatRupiah(h.paidAmount)}`,
  ]
    .filter(Boolean)
    .join(", ")

function HonorTable({ items }: { items: TutorHonorSummary[] }) {
  const columns = React.useMemo(
    () =>
      column.columns([
        column.accessor("month", {
          header: "Bulan",
          enableSorting: false,
          cell: ({ row }) => (
            <Link
              to={`/tutor/honor/${row.original.month}`}
              className="font-bold text-primary-text-primary hover:underline"
            >
              {monthLabel(row.original.month)}
            </Link>
          ),
        }),
        column.accessor("sessions", {
          header: "Sesi",
          enableSorting: false,
        }),
        column.accessor("total", {
          header: "Total honor",
          enableSorting: false,
          cell: ({ row }) => formatRupiah(row.original.total),
        }),
        column.accessor("paidAmount", {
          header: "Sudah dibayar",
          enableSorting: false,
          cell: ({ row }) => formatRupiah(row.original.paidAmount),
        }),
        column.accessor("status", {
          header: "Status",
          enableSorting: false,
          cell: ({ row }) => statusBadge(row.original),
        }),
      ]),
    []
  )

  return (
    <DataTable
      columns={columns}
      data={items}
      getRowId={(h) => h.month}
      manualPagination={false}
      manualSorting={false}
      defaultPageSize={12}
      pageSizeOptions={[12, 24]}
      itemLabel="bulan"
      renderListItem={(h) => (
        <ListItem
          key={h.month}
          icon={<WalletIcon />}
          title={monthLabel(h.month)}
          description={description(h)}
          badge={statusBadge(h)}
          chevron
          render={<Link to={`/tutor/honor/${h.month}`} />}
        />
      )}
    />
  )
}

function SummaryCard({ items }: { items: TutorHonorSummary[] }) {
  const { total, paid, toConfirm } = summarizeHonors(items)
  const stats = [
    { label: "Total honor", value: formatRupiah(total) },
    { label: "Sudah dibayar", value: formatRupiah(paid) },
    {
      label: "Perlu konfirmasi",
      value: toConfirm > 0 ? `${toConfirm} bulan` : "Tidak ada",
    },
  ]
  return (
    <section
      aria-label="Ringkasan honor"
      className="grid grid-cols-2 gap-x-ns-4xl gap-y-ns-m rounded-(--comp-radius-md) border border-grayscale-border-default bg-grayscale-surface-default p-ns-l leading-normal lg:grid-cols-3 lg:px-ns-2xl lg:py-ns-xl"
    >
      {stats.map(({ label, value }) => (
        <div key={label} className="flex flex-col gap-ns-2xs">
          <p className="text-caption text-grayscale-text-caption lg:text-subtitle">
            {label}
          </p>
          <p className="text-body font-bold text-grayscale-text-title lg:text-headline">
            {value}
          </p>
        </div>
      ))}
    </section>
  )
}

function HonorTutor() {
  const query = useQuery(tutorHonorsQuery())

  return (
    <DetailScreen
      title="Honor"
      backLabel="Akun"
      backTo="/tutor/akun"
      desktopHeader="page"
      desktopWidth="wide"
      className="gap-ns-2xl lg:pt-ns-3xl"
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat honor…" />
      ) : query.isError ? (
        <DataState
          state="error"
          title="Honor gagal dimuat"
          description="Periksa koneksi Anda, lalu coba lagi."
          action={{ label: "Coba lagi", onClick: () => query.refetch() }}
        />
      ) : query.data.length === 0 ? (
        <DataState
          state="empty"
          title="Belum ada honor"
          description="Honor muncul setelah Pengelola LBB menghitung rekap dari presensi yang sudah final."
        />
      ) : (
        <>
          <SummaryCard items={query.data} />
          <div className="flex flex-col gap-ns-xs">
            <p className="text-caption leading-normal text-grayscale-text-caption">
              Honor adalah jumlah sesi dengan presensi final dikali tarif per
              sesi. Dana dibayar di luar aplikasi, PINTARA hanya mencatatnya.
              <span className="hidden lg:inline">
                {" "}
                Pilih bulan untuk melihat rincian.
              </span>
            </p>
            <HonorTable items={query.data} />
          </div>
        </>
      )}
    </DetailScreen>
  )
}

export { HonorTutor }
