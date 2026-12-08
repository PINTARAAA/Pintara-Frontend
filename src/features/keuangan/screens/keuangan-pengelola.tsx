import * as React from "react"
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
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
  CardContent,
  CardHeader,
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
  toast,
  TopAppBarButton,
  type FilterValues,
} from "@/components"
import {
  calculateHonor,
  honorRecapQuery,
  METHOD_LABEL,
  monthKey,
} from "@/features/keuangan/api"
import type { HonorRecap, TutorHonor } from "@/types/keuangan"

import {
  PeriodSelect,
  StudentBillsPanel,
  StudentBillsPeriodPill,
  useReportDownload,
} from "@/features/keuangan/components"

import { parseMonth, formatRupiah, formatRupiahCompact } from "@/lib/format"
import { getErrorMessage } from "@/lib/api"
import { cn } from "@/lib/styles"

/*
 * Keuangan (tab pengelola) · tab Honor Tutor · Tagihan Siswa.
 *
 * P7 · Rekap & Pembayaran Honor · Figma "Honor / Belum dihitung" dan
 * "Honor / Rekap": pil periode → [belum dihitung: info presensi final,
 * peringatan tarif, cara perhitungan, Hitung Rekap Honor] atau [ringkasan
 * total + bar dibayar/belum di atas → data table honor tutor: cari nama,
 * filter status, paginasi; baris membuka rincian].
 * Tab, bulan disimpan di ?tab=tagihan&bulan=YYYY-MM. Tab Tagihan Siswa dan
 * tombol unduh laporan memakai komponen P8 · Laporan Keuangan.
 *
 * Desktop: Page header "Keuangan" dengan pil periode + tombol di kanan
 * (Hitung Rekap Honor saat belum dihitung, Unduh setelah dihitung); tab
 * selebar 420px. Rekap honor tampil penuh (ringkasan di atas, tabel di
 * bawah); "belum dihitung" tetap dua kolom (banner kiri, cara perhitungan
 * kanan 420px).
 */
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

  /* Dipakai panel Honor dan aksi Page header desktop (cache yang sama) */
  const honor = useQuery({
    ...honorRecapQuery(month),
    placeholderData: keepPreviousData,
  })
  const calculate = useCalculateHonor()
  const onHonorMonthChange = (key: string, isCurrent: boolean) =>
    setParam("bulan", isCurrent ? null : key)

  const honorData = honor.data
  /*
   * Unduh langsung laporan lengkap (.xlsx) periode yang tampil: tab Honor
   * memakai bulan rekap (default bulan terbaru dari BE), tab Tagihan memakai
   * ?bulan atau bulan ini.
   */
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
          <TabsList className="border-grayscale-border-default w-full border-b *:-mb-px lg:w-105">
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

/* Hitung rekap honor bulan tertentu (tombol di panel mobile & header desktop) */
function useCalculateHonor() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (month: Date) => calculateHonor(month),
    networkMode: "always",
    onSuccess: (result) => {
      void queryClient.invalidateQueries({ queryKey: ["honor"] })
      toast.success("Rekap honor dihitung", {
        description: `${result.tutors} tutor · total ${formatRupiah(result.total)}.`,
      })
    },
    onError: (error) =>
      toast.error("Rekap gagal dihitung", {
        description: getErrorMessage(error),
      }),
  })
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
        "gap-ns-2xl flex flex-col transition-opacity",
        data.state === "belum_dihitung" &&
          "lg:gap-x-ns-4xl lg:grid wide:grid-cols-[minmax(0,1fr)_420px] lg:items-start",
        query.isPlaceholderData && "opacity-60"
      )}
    >
      {/* Desktop: pil periode pindah ke Page header */}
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

/* "Honor / Belum dihitung" */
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
      {/* Desktop: banner di kolom kiri */}
      <div className="contents wide:col-start-1 wide:row-start-1 lg:flex lg:flex-col lg:gap-ns-2xl">
        <AlertBanner
          status="info"
          title={`Rekap honor ${monthName(data.month)} belum dihitung`}
          description={`${data.final} dari ${data.total} presensi sudah final. Presensi yang belum final tidak ikut dihitung.`}
          action={
            data.final < data.total
              ? {
                  label: "Verifikasi presensi",
                  onClick: () => navigate("/pengelola/presensi"),
                }
              : undefined
          }
        />

        {data.tutorsWithoutRate.map((name) => (
          <AlertBanner
            key={name}
            status="warning"
            title={`Tarif honor ${name} belum diatur`}
            description="Tutor ini ditandai dan tidak ikut dihitung sampai tarifnya diatur."
            action={{
              label: "Atur tarif",
              /* SEMENTARA: layar Data Tutor (P9) */
              onClick: () => navigate("/pengelola/tutor"),
            }}
          />
        ))}
      </div>

      <Card size="compact" className="wide:col-start-2 wide:row-start-1">
        <CardHeader>
          <CardTitle>Cara perhitungan</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-caption text-grayscale-text-caption leading-normal">
            Total honor tutor = Σ (sesi terverifikasi × tarif per sesi)
          </p>
        </CardContent>
      </Card>

      {/* Desktop: tombol pindah ke Page header */}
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

/* "Honor / Rekap" */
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
    <div className="gap-ns-2xl flex flex-col">
      <section
        aria-label="Ringkasan honor"
        className="gap-ns-m border-grayscale-border-default bg-grayscale-surface-default p-ns-l flex flex-col rounded-(--comp-radius-md) border leading-normal"
      >
        <div className="gap-ns-2xs flex flex-col">
          <p className="text-caption text-grayscale-text-caption">
            Total honor {monthName(data.month)}
          </p>
          <p className="text-h3 text-grayscale-text-title font-bold">
            {formatRupiah(data.total)}
          </p>
          <p className="text-caption text-grayscale-text-caption">
            {data.sessions} sesi · {tutors} tutor · dihitung{" "}
            {stamp(data.calculatedAt)}
          </p>
        </div>
        <StackedProgressBar
          total={data.total}
          segments={[
            { label: "Dibayar", value: data.paid.amount, tone: "success" },
          ]}
        />
        <ul className="gap-x-ns-l gap-y-ns-s text-caption text-grayscale-text-body flex flex-wrap">
          <li className="gap-ns-xs inline-flex items-center">
            <span
              aria-hidden="true"
              className="bg-success size-2 rounded-full"
            />
            Dibayar {formatRupiahCompact(data.paid.amount)} · {data.paid.tutors}{" "}
            tutor
          </li>
          <li className="gap-ns-xs inline-flex items-center">
            <span
              aria-hidden="true"
              className="bg-grayscale-surface-disabled ring-grayscale-border-default size-2 rounded-full ring-1 ring-inset"
            />
            Belum {formatRupiahCompact(data.unpaid.amount)} ·{" "}
            {data.unpaid.tutors} tutor
          </li>
        </ul>
      </section>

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
            description={`${h.sessions} sesi · ${METHOD_LABEL[h.method]}`}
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

export { KeuanganPengelola }
