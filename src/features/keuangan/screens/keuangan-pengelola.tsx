import * as React from "react"
import {
  keepPreviousData,
  useQuery,
  type UseQueryResult,
} from "@tanstack/react-query"
import { format } from "date-fns"
import { id as localeId } from "date-fns/locale"
import { DownloadIcon, UserIcon } from "lucide-react"
import { Link, useNavigate, useSearchParams } from "react-router"

import {
  TabScreen,
  AlertBanner,
  Button,
  Card,
  CardTitle,
  DataState,
  DataTable,
  ListItem,
  StackedProgressBar,
  StatusBadge,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  createDataTableColumnHelper,
  TopAppBarButton,
  type FilterValues,
} from "@/components"
import {
  honorRecapQuery,
  METHOD_LABEL,
  monthKey,
} from "@/features/keuangan/api"
import type { HonorRecap, TutorHonor } from "@/types/keuangan"

import { CardSection, CardSectionDivider } from "@/features/tagihan/components"
import {
  PeriodSelect,
  StudentBillsPanel,
  StudentBillsPeriodPill,
} from "@/features/keuangan/components"
import { useCalculateHonor, useReportDownload } from "@/features/keuangan/hooks"

import { parseMonth, formatRupiah } from "@/lib/format"
import { cn } from "@/lib/styles"

const monthName = (d: Date) => format(d, "MMMM", { locale: localeId })
const stamp = (d: Date) => format(d, "d MMM, HH.mm", { locale: localeId })

const honorPaid = (h: TutorHonor) => h.paidAmount ?? h.payment?.amount ?? 0

const honorStatus = (h: TutorHonor): "lunas" | "sebagian" | "belum_bayar" => {
  const paid = honorPaid(h)
  if (paid >= h.total) return "lunas"
  return paid > 0 ? "sebagian" : "belum_bayar"
}

const honorColumn = createDataTableColumnHelper<TutorHonor>()

const buildHonorColumns = (monthParam: string) =>
  honorColumn.columns([
    honorColumn.accessor("name", {
      header: "Tutor",
      cell: ({ row }) => (
        <Link
          to={`/pengelola/keuangan/honor/${monthParam}/${row.original.tutorId}`}
          className="font-bold text-primary-text-primary hover:underline"
        >
          {row.original.name}
        </Link>
      ),
    }),
    honorColumn.accessor("sessions", {
      header: "Sesi",
      cell: ({ row }) => `${row.original.sessions} sesi`,
    }),
    honorColumn.accessor("total", {
      header: "Total",
      cell: ({ row }) => formatRupiah(row.original.total),
    }),
    honorColumn.display({
      id: "paid",
      header: "Dibayar",
      cell: ({ row }) => formatRupiah(honorPaid(row.original)),
    }),
    honorColumn.display({
      id: "remaining",
      header: "Sisa",
      cell: ({ row }) =>
        formatRupiah(Math.max(row.original.total - honorPaid(row.original), 0)),
    }),
    honorColumn.display({
      id: "status",
      header: "Status",
      cell: ({ row }) => (
        <StatusBadge category="pembayaran" status={honorStatus(row.original)} />
      ),
    }),
  ])

function KeuanganPengelola() {
  const [params, setParams] = useSearchParams()
  const tab = params.get("tab") === "tagihan" ? "tagihan" : "honor"
  const month = parseMonth(params.get("bulan"))

  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  const honor = useQuery({
    ...honorRecapQuery(month),
    placeholderData: keepPreviousData,
  })
  const calculate = useCalculateHonor()
  const onHonorMonthChange = (key: string, isCurrent: boolean) =>
    setParam("bulan", isCurrent ? null : key)

  const honorData = honor.data
  const report = useReportDownload()
  const reportMonth =
    (tab === "honor" ? honorData?.month : undefined) ?? month ?? new Date()
  const downloadReport = () => report.download(reportMonth)
  const download = (
    <Button
      variant="secondary"
      size="sm"
      disabled={report.isPending}
      onClick={downloadReport}
    >
      {report.isPending ? "Menyiapkan…" : "Unduh"}
    </Button>
  )
  const onBillsMonthChange = (key: string) =>
    setParam("bulan", key === monthKey(new Date()) ? null : key)
  const desktopActions =
    tab === "tagihan" ? (
      <>
        <StudentBillsPeriodPill
          month={month}
          onMonthChange={onBillsMonthChange}
        />
        {download}
      </>
    ) : honorData ? (
      <>
        <PeriodSelect
          month={honorData.month}
          months={honorData.months}
          onChange={(key) =>
            onHonorMonthChange(
              key,
              key === monthKey(honorData.months[0] ?? honorData.month)
            )
          }
          showLabel
        />
        {honorData.state === "belum_dihitung" ? (
          <Button
            size="sm"
            onClick={() => calculate.mutate(honorData.month)}
            disabled={calculate.isPending || honorData.final === 0}
          >
            {calculate.isPending ? "Menghitung…" : "Hitung Rekap Honor"}
          </Button>
        ) : (
          download
        )}
      </>
    ) : (
      download
    )

  return (
    <Tabs
      value={tab}
      onValueChange={(v) => setParam("tab", v === "tagihan" ? "tagihan" : null)}
      className="contents"
    >
      <TabScreen
        title="Keuangan"
        desktopHeader="page"
        desktopHeaderActions={desktopActions}
        action={
          <TopAppBarButton
            label="Unduh laporan keuangan"
            disabled={report.isPending}
            onClick={downloadReport}
          >
            <DownloadIcon />
          </TopAppBarButton>
        }
        subheader={
          <TabsList className="w-full border-b border-grayscale-border-default *:-mb-px lg:w-105">
            <TabsTrigger value="honor">Honor Tutor</TabsTrigger>
            <TabsTrigger value="tagihan">Tagihan Siswa</TabsTrigger>
          </TabsList>
        }
      >
        <TabsContent value="honor" className="flex flex-col">
          <HonorPanel
            query={honor}
            calculate={calculate}
            onMonthChange={onHonorMonthChange}
          />
        </TabsContent>
        <TabsContent value="tagihan" className="flex flex-col">
          <StudentBillsPanel
            month={month}
            desktopPill="header"
            onMonthChange={onBillsMonthChange}
          />
        </TabsContent>
      </TabScreen>
    </Tabs>
  )
}

function HonorPanel({
  query,
  calculate,
  onMonthChange,
}: {
  query: UseQueryResult<HonorRecap>
  calculate: ReturnType<typeof useCalculateHonor>
  onMonthChange: (key: string, isCurrent: boolean) => void
}) {
  const data = query.data

  if (query.isPending) {
    return <DataState state="loading" loadingLabel="Memuat rekap honor…" />
  }
  if (query.isError || !data) {
    return (
      <DataState
        state="error"
        title="Rekap honor gagal dimuat"
        description="Periksa koneksi Anda, lalu coba lagi."
        action={{ label: "Coba lagi", onClick: () => query.refetch() }}
      />
    )
  }

  return (
    <div
      aria-busy={query.isPlaceholderData}
      className={cn(
        "flex flex-col gap-ns-2xl transition-opacity",
        query.isPlaceholderData && "opacity-60"
      )}
    >
      <div className="lg:hidden">
        <PeriodSelect
          month={data.month}
          months={data.months}
          onChange={(key) =>
            onMonthChange(key, key === monthKey(data.months[0] ?? data.month))
          }
        />
      </div>

      {data.state === "belum_dihitung" ? (
        <NotCalculated
          data={data}
          calculating={calculate.isPending}
          onCalculate={() => calculate.mutate(data.month)}
        />
      ) : (
        <Recap data={data} />
      )}
    </div>
  )
}

function NotCalculated({
  data,
  calculating,
  onCalculate,
}: {
  data: Extract<HonorRecap, { state: "belum_dihitung" }>
  calculating: boolean
  onCalculate: () => void
}) {
  const navigate = useNavigate()
  return (
    <>
      {data.tutorsWithoutRate.map((name) => (
        <AlertBanner
          key={name}
          status="warning"
          title={`Tarif honor ${name} belum diatur`}
          description="Tutor ini ditandai dan tidak ikut dihitung sampai tarifnya diatur."
          action={{
            label: "Atur tarif",
            onClick: () => navigate("/pengelola/tutor"),
          }}
        />
      ))}

      <Card size="compact" className="gap-ns-l">
        <div className="flex flex-col gap-ns-s">
          <CardTitle>
            Rekap honor {monthName(data.month)} belum dihitung
          </CardTitle>
          <p className="text-caption leading-normal text-grayscale-text-caption">
            Presensi yang belum final tidak ikut dihitung.
          </p>
        </div>

        <CardSectionDivider />

        <div className="@container">
          <div className="grid gap-ns-l @3xl:grid-cols-2 @3xl:gap-ns-3xl">
            <CardSection
              title={`${data.final} dari ${data.total} presensi sudah final`}
            >
              <StackedProgressBar
                total={Math.max(data.total, 1)}
                segments={[
                  { label: "Final", value: data.final, tone: "success" },
                ]}
              />
              <p className="text-caption leading-normal text-grayscale-text-caption">
                {data.final === 0
                  ? "Rekap bisa dihitung setelah ada presensi yang final."
                  : "Rekap bisa dihitung sekarang, atau tunggu presensi lain final."}
              </p>
              {data.final < data.total && (
                <Link
                  to="/pengelola/presensi"
                  className="text-subtitle font-bold text-primary-text-primary hover:underline"
                >
                  Verifikasi presensi
                </Link>
              )}
            </CardSection>

            <CardSection
              title="Cara perhitungan"
              className="border-t border-grayscale-border-default pt-ns-l @3xl:border-t-0 @3xl:border-l @3xl:pt-0 @3xl:pl-ns-3xl"
            >
              <p className="text-subtitle leading-normal text-grayscale-text-body">
                Total honor tutor = Σ (sesi terverifikasi × tarif per sesi)
              </p>
            </CardSection>
          </div>
        </div>
      </Card>

      <Button
        className="lg:hidden"
        onClick={onCalculate}
        disabled={calculating || data.final === 0}
      >
        {calculating ? "Menghitung…" : "Hitung Rekap Honor"}
      </Button>
    </>
  )
}

function Recap({ data }: { data: Extract<HonorRecap, { state: "dihitung" }> }) {
  const tutors = data.unpaidHonors.length + data.paidHonors.length
  const monthParam = monthKey(data.month)
  const [search, setSearch] = React.useState("")
  const [filterValues, setFilterValues] = React.useState<FilterValues>({})

  const columns = React.useMemo(
    () => buildHonorColumns(monthParam),
    [monthParam]
  )

  const all = [...data.unpaidHonors, ...data.paidHonors]
  const needle = search.trim().toLowerCase()
  const statusFilter =
    typeof filterValues.status === "string" ? filterValues.status : ""
  const rows = all.filter(
    (h) =>
      (!needle || h.name.toLowerCase().includes(needle)) &&
      (!statusFilter || honorStatus(h) === statusFilter)
  )

  return (
    <div className="flex flex-col gap-ns-2xl">
      <Card size="compact" aria-label="Ringkasan honor">
        <div className="@container">
          <div className="grid gap-ns-l @3xl:grid-cols-2 @3xl:gap-ns-3xl">
            <div className="flex flex-col justify-center gap-ns-m leading-normal">
              <div className="flex flex-col gap-ns-2xs">
                <p className="text-caption text-grayscale-text-caption">
                  Total honor {monthName(data.month)}
                </p>
                <p className="text-h3 font-bold text-grayscale-text-title">
                  {formatRupiah(data.total)}
                </p>
                <p className="text-caption text-grayscale-text-caption">
                  {data.sessions} sesi, {tutors} tutor, dihitung{" "}
                  {stamp(data.calculatedAt)}
                </p>
              </div>
              <StackedProgressBar
                total={data.total}
                segments={[
                  {
                    label: "Dibayar",
                    value: data.paid.amount,
                    tone: "success",
                  },
                ]}
              />
            </div>

            <CardSection
              title="Pembayaran"
              className="border-t border-grayscale-border-default pt-ns-l @3xl:border-t-0 @3xl:border-l @3xl:pt-0 @3xl:pl-ns-3xl"
            >
              <dl className="flex flex-col gap-ns-m leading-normal">
                <PaymentRow
                  tone="paid"
                  label="Dibayar"
                  note={`${data.paid.tutors} tutor`}
                  amount={data.paid.amount}
                />
                <PaymentRow
                  tone="unpaid"
                  label="Belum dibayar"
                  note={`${data.unpaid.tutors} tutor`}
                  amount={data.unpaid.amount}
                />
              </dl>
            </CardSection>
          </div>
        </div>
      </Card>

      {data.skipped.length > 0 && (
        <AlertBanner
          status="warning"
          title={`${data.skipped.length} tutor belum dihitung`}
          description={`Tarif ${data.skipped.join(", ")} belum diatur. Hitung ulang setelah tarif diatur.`}
        />
      )}

      <DataTable
        columns={columns}
        data={rows}
        getRowId={(h) => h.tutorId}
        manualPagination={false}
        manualSorting={false}
        defaultPageSize={8}
        pageSizeOptions={[8, 16, 24, 48]}
        itemLabel="tutor"
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Cari nama tutor"
        filters={[
          {
            id: "status",
            label: "Status",
            options: [
              { value: "lunas", label: "Lunas" },
              { value: "sebagian", label: "Sebagian" },
              { value: "belum_bayar", label: "Belum Bayar" },
            ],
          },
        ]}
        filterValues={filterValues}
        onFilterChange={setFilterValues}
        filterTitle="Filter honor"
        emptyTitle="Honor tidak ditemukan"
        emptyDescription="Tidak ada tutor yang cocok dengan pencarian atau filter."
        renderListItem={(h) => (
          <ListItem
            key={h.tutorId}
            icon={<UserIcon />}
            title={h.name}
            description={`${h.sessions} sesi, ${METHOD_LABEL[h.method]}`}
            badge={
              <StatusBadge category="pembayaran" status={honorStatus(h)} />
            }
            trailingText={formatRupiah(Math.max(h.total - honorPaid(h), 0))}
            chevron
            render={
              <Link
                to={`/pengelola/keuangan/honor/${monthParam}/${h.tutorId}`}
              />
            }
          />
        )}
      />
    </div>
  )
}

function PaymentRow({
  tone,
  label,
  note,
  amount,
}: {
  tone: "paid" | "unpaid"
  label: string
  note: string
  amount: number
}) {
  return (
    <div className="flex items-center justify-between gap-ns-m">
      <dt className="flex items-center gap-ns-s text-subtitle text-grayscale-text-body">
        <span
          aria-hidden="true"
          className={cn(
            "size-2 rounded-full",
            tone === "paid"
              ? "bg-success"
              : "bg-grayscale-surface-disabled ring-1 ring-grayscale-border-default ring-inset"
          )}
        />
        {label}
        <span className="text-caption text-grayscale-text-caption">{note}</span>
      </dt>
      <dd className="text-subtitle font-bold text-grayscale-text-title">
        {formatRupiah(amount)}
      </dd>
    </div>
  )
}

export { KeuanganPengelola }
