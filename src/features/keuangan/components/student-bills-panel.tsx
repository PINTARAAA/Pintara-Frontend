import * as React from "react"
import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { format } from "date-fns"
import { id as localeId } from "date-fns/locale"
import { ReceiptIcon, UserIcon } from "lucide-react"
import { Link } from "react-router"

import {
  Link as TextLink,
  DataState,
  DataTable,
  ListItem,
  StackedProgressBar,
  StatusBadge,
  createDataTableColumnHelper,
  type FilterValues,
} from "@/components"
import { studentBillsQuery } from "@/features/keuangan/api"
import { IssueBillsDialog } from "@/features/keuangan/components/issue-bills-dialog"
import { PeriodSelect } from "@/features/keuangan/components/period-select"
import type { StudentBillList, StudentBillRow } from "@/types/keuangan"

import {
  formatDateTime,
  formatRupiah,
  formatRupiahCompact,
  formatDayMonth,
} from "@/lib/format"
import { cn } from "@/lib/styles"

/*
 * P8 · Tagihan siswa · Figma "Laporan Keuangan / Tagihan siswa".
 *
 * Pil periode → ringkasan full-width (terbayar dari total, sisa, bar
 * Lunas/Sebagian/Belum bayar) → data table tagihan (cari siswa, filter
 * status, paginasi; baris membuka rincian). Dipakai layar Tagihan Siswa (P8)
 * dan tab Tagihan Siswa di Keuangan.
 *
 * #42 (belum ada frame Figma): periode kosong → tombol Terbitkan Tagihan;
 * setelah terbit, ringkasan menyebut kapan diterbitkan dan tautan
 * "Tagihkan siswa yang belum" untuk siswa yang baru punya jadwal.
 *
 * Data dari GET /pengelola/tagihan berupa array penuh, jadi pencarian,
 * filter, sorting, dan paginasi dikerjakan di klien.
 */
const monthLabel = (d: Date) => format(d, "MMMM yyyy", { locale: localeId })

const billColumn = createDataTableColumnHelper<StudentBillRow>()

/* Pil periode tagihan untuk Page header desktop (cache query yang sama) */
function StudentBillsPeriodPill({
  month,
  onMonthChange,
}: {
  month?: Date
  onMonthChange: (key: string) => void
}) {
  const { data } = useQuery({
    ...studentBillsQuery(month),
    placeholderData: keepPreviousData,
  })
  if (!data) return null
  return (
    <PeriodSelect
      month={data.month}
      months={data.months}
      onChange={onMonthChange}
      showLabel
    />
  )
}

function StudentBillsPanel({
  month,
  onMonthChange,
  desktopPill = "inline",
  className,
}: {
  month?: Date
  onMonthChange: (key: string) => void
  /* header = pil periode tampil di Page header desktop, bukan di panel */
  desktopPill?: "inline" | "header"
  className?: string
}) {
  const query = useQuery({
    ...studentBillsQuery(month),
    placeholderData: keepPreviousData,
  })
  const data = query.data
  const [issueOpen, setIssueOpen] = React.useState(false)

  if (query.isPending) {
    return <DataState state="loading" loadingLabel="Memuat tagihan siswa…" />
  }
  if (query.isError || !data) {
    return (
      <DataState
        state="error"
        title="Tagihan siswa gagal dimuat"
        description="Periksa koneksi Anda, lalu coba lagi."
        action={{ label: "Coba lagi", onClick: () => query.refetch() }}
      />
    )
  }

  const count = data.unpaid.length + data.partial.length + data.paidOff.length

  return (
    <div
      aria-busy={query.isPlaceholderData}
      className={cn(
        "gap-ns-2xl flex flex-col transition-opacity",
        query.isPlaceholderData && "opacity-60",
        className
      )}
    >
      <div className={cn(desktopPill === "header" && "lg:hidden")}>
        <PeriodSelect
          month={data.month}
          months={data.months}
          onChange={onMonthChange}
        />
      </div>

      {count === 0 ? (
        <DataState
          state="empty"
          icon={<ReceiptIcon />}
          title="Belum ada tagihan"
          description={`Tagihan ${monthLabel(data.month)} belum diterbitkan. Tagihan juga terbit otomatis setiap tanggal 1.`}
          action={{
            label: "Terbitkan Tagihan",
            onClick: () => setIssueOpen(true),
          }}
        />
      ) : (
        <BillList data={data} onIssue={() => setIssueOpen(true)} />
      )}

      <IssueBillsDialog
        month={data.month}
        open={issueOpen}
        onOpenChange={setIssueOpen}
      />
    </div>
  )
}

function BillList({
  data,
  onIssue,
}: {
  data: StudentBillList
  onIssue: () => void
}) {
  const open = data.unpaid.length + data.partial.length
  const paidAmount = (rows: StudentBillRow[]) =>
    rows.reduce((sum, r) => sum + r.total - r.remaining, 0)
  const all = [...data.unpaid, ...data.partial, ...data.paidOff]

  const [search, setSearch] = React.useState("")
  const [filterValues, setFilterValues] = React.useState<FilterValues>({})

  const columns = React.useMemo(
    () =>
      billColumn.columns([
        billColumn.accessor("studentName", {
          header: "Siswa",
          cell: ({ row }) => (
            <Link
              to={`/pengelola/laporan-keuangan/tagihan/${row.original.id}`}
              className="font-bold text-primary-text-primary hover:underline"
            >
              {row.original.studentName}
            </Link>
          ),
        }),
        billColumn.accessor("sessions", {
          header: "Sesi",
          cell: ({ row }) => `${row.original.sessions} sesi`,
        }),
        billColumn.accessor("dueDate", {
          header: "Jatuh tempo",
          cell: ({ row }) => formatDayMonth(row.original.dueDate),
        }),
        billColumn.accessor("total", {
          header: "Total",
          cell: ({ row }) => formatRupiah(row.original.total),
        }),
        billColumn.display({
          id: "paid",
          header: "Dibayar",
          cell: ({ row }) =>
            formatRupiah(row.original.total - row.original.remaining),
        }),
        billColumn.accessor("remaining", {
          header: "Sisa",
          cell: ({ row }) => formatRupiah(row.original.remaining),
        }),
        billColumn.accessor("status", {
          header: "Status",
          cell: ({ row }) => (
            <StatusBadge category="pembayaran" status={row.original.status} />
          ),
        }),
      ]),
    []
  )

  const needle = search.trim().toLowerCase()
  const statusFilter =
    typeof filterValues.status === "string" ? filterValues.status : ""
  const rows = all.filter(
    (r) =>
      (!needle || r.studentName.toLowerCase().includes(needle)) &&
      (!statusFilter || r.status === statusFilter)
  )

  return (
    <div className="gap-ns-2xl flex flex-col">
      <section
        aria-label="Ringkasan tagihan"
        className="gap-ns-m border-grayscale-border-default bg-grayscale-surface-default p-ns-l flex flex-col rounded-(--comp-radius-md) border leading-normal"
      >
        <div className="gap-ns-s flex flex-col">
          <p className="text-body text-grayscale-text-title font-bold">
            {formatRupiahCompact(data.paid)} dari{" "}
            {formatRupiahCompact(data.total)} terbayar
          </p>
          <p className="text-caption text-grayscale-text-caption">
            {open > 0
              ? `Sisa ${formatRupiahCompact(data.remaining)} dari ${open} tagihan`
              : "Semua tagihan sudah lunas"}
          </p>
        </div>
        <StackedProgressBar
          total={data.total}
          segments={[
            {
              label: "Lunas",
              value: paidAmount(data.paidOff),
              tone: "success",
            },
            {
              label: "Sebagian",
              value: paidAmount(data.partial),
              tone: "warning",
            },
          ]}
        />
        <ul className="gap-x-ns-l gap-y-ns-s text-caption text-grayscale-text-body flex flex-wrap">
          <li className="gap-ns-xs inline-flex items-center">
            <span
              aria-hidden="true"
              className="bg-success size-2 rounded-full"
            />
            Lunas · {data.paidOff.length}
          </li>
          <li className="gap-ns-xs inline-flex items-center">
            <span
              aria-hidden="true"
              className="bg-warning size-2 rounded-full"
            />
            Sebagian · {data.partial.length}
          </li>
          <li className="gap-ns-xs inline-flex items-center">
            <span
              aria-hidden="true"
              className="bg-grayscale-surface-disabled ring-grayscale-border-default size-2 rounded-full ring-1 ring-inset"
            />
            Belum bayar · {data.unpaid.length}
          </li>
        </ul>
        <div className="gap-ns-s border-grayscale-border-disabled pt-ns-m flex flex-wrap items-center justify-between border-t">
          <p className="text-caption text-grayscale-text-caption">
            {data.generatedAt
              ? `Diterbitkan ${formatDateTime(data.generatedAt)}`
              : "Tagihan periode ini"}
          </p>
          <TextLink
            size="sm"
            className="-my-ns-s"
            render={<button type="button" />}
            onClick={onIssue}
          >
            Tagihkan siswa yang belum
          </TextLink>
        </div>
      </section>

      <DataTable
        columns={columns}
        data={rows}
        getRowId={(r) => r.id}
        manualPagination={false}
        manualSorting={false}
        defaultPageSize={8}
        pageSizeOptions={[8, 16, 24, 48]}
        itemLabel="tagihan"
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Cari nama siswa"
        filters={[
          {
            id: "status",
            label: "Status",
            options: [
              { value: "lunas", label: "Lunas" },
              { value: "sebagian", label: "Sebagian" },
              { value: "belum_bayar", label: "Belum bayar" },
            ],
          },
        ]}
        filterValues={filterValues}
        onFilterChange={setFilterValues}
        filterTitle="Filter tagihan"
        emptyTitle="Tagihan tidak ditemukan"
        emptyDescription="Tidak ada tagihan yang cocok dengan pencarian atau filter."
        renderListItem={(r) => (
          <ListItem
            key={r.id}
            icon={<UserIcon />}
            title={r.studentName}
            description={`${r.sessions} sesi · jatuh tempo ${formatDayMonth(r.dueDate)}`}
            badge={
              <StatusBadge category="pembayaran" status={r.status} />
            }
            trailingText={formatRupiah(r.remaining)}
            chevron
            render={
              <Link to={`/pengelola/laporan-keuangan/tagihan/${r.id}`} />
            }
          />
        )}
      />
    </div>
  )
}

export { StudentBillsPanel, StudentBillsPeriodPill }
