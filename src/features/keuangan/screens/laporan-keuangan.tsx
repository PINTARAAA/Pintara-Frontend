import * as React from "react"
import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { format } from "date-fns"
import { id as localeId } from "date-fns/locale"
import {
  CreditCardIcon,
  DownloadIcon,
  ReceiptIcon,
  TagIcon,
  UsersIcon,
  WalletIcon,
} from "lucide-react"
import { Link, useNavigate, useSearchParams } from "react-router"

import {
  Card,
  DetailScreen,
  Button,
  DataState,
  ListItem,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TopAppBarButton,
} from "@/components"
import { DashboardList } from "@/features/dashboard/components"
import { monthKey, financeSummaryQuery } from "@/features/keuangan/api"
import { allSessionTypesQuery } from "@/features/master-data"
import type { FinanceSummary } from "@/types/keuangan"

import { CardSection } from "@/features/tagihan/components"
import { PeriodSelect } from "@/features/keuangan/components"
import { useReportDownload } from "@/features/keuangan/hooks"
import { parseMonth, formatRupiah, formatRupiahCompact } from "@/lib/format"
import { cn } from "@/lib/styles"

const monthLabel = (d: Date) => format(d, "MMMM yyyy", { locale: localeId })

function LaporanKeuangan() {
  const [params, setParams] = useSearchParams()
  const month = parseMonth(params.get("bulan"))
  const report = useReportDownload()
  const navigate = useNavigate()
  const query = useQuery({
    ...financeSummaryQuery(month),
    placeholderData: keepPreviousData,
  })
  const data = query.data
  const hasData = data?.state === "ada"

  const setMonth = (key: string) => {
    const next = new URLSearchParams(params)
    if (key === monthKey(new Date())) next.delete("bulan")
    else next.set("bulan", key)
    setParams(next, { replace: true })
  }

  const periodPill = data && (
    <PeriodSelect
      month={data.month}
      months={data.months}
      onChange={setMonth}
      showLabel
    />
  )

  return (
    <DetailScreen
      title="Laporan Keuangan"
      backLabel={null}
      desktopHeader="page"
      desktopActions="header"
      desktopWidth="wide"
      desktopHeaderActions={periodPill}
      action={
        hasData && (
          <span className="lg:hidden">
            <TopAppBarButton
              label="Unduh laporan keuangan"
              disabled={report.isPending}
              onClick={() => data && report.download(data.month)}
            >
              <DownloadIcon />
            </TopAppBarButton>
          </span>
        )
      }
      footer={
        hasData && (
          <Button
            size="sm"
            disabled={report.isPending}
            onClick={() => report.download(data.month)}
          >
            {report.isPending ? "Menyiapkan…" : "Unduh Laporan"}
          </Button>
        )
      }
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat laporan keuangan…" />
      ) : query.isError || !data ? (
        <DataState
          state="error"
          title="Laporan keuangan gagal dimuat"
          description="Periksa koneksi Anda, lalu coba lagi."
          action={{ label: "Coba lagi", onClick: () => query.refetch() }}
        />
      ) : (
        <div
          aria-busy={query.isPlaceholderData}
          className={cn(
            "flex flex-col gap-ns-2xl transition-opacity",
            query.isPlaceholderData && "opacity-60"
          )}
        >
          <div className="lg:hidden">{periodPill}</div>

          {data.state === "kosong" ? (
            <DataState
              state="empty"
              icon={<WalletIcon />}
              title="Belum ada data keuangan"
              description={`Tagihan dan rekap honor ${monthLabel(data.month)} akan muncul setelah periode berjalan.`}
              action={{
                label: "Buka Tagihan Siswa",
                onClick: () =>
                  navigate(
                    `/pengelola/laporan-keuangan/tagihan${monthKey(data.month) === monthKey(new Date()) ? "" : `?bulan=${monthKey(data.month)}`}`
                  ),
              }}
            />
          ) : (
            <Summary data={data} />
          )}
          {data.state === "kosong" && <TariffSection />}
        </div>
      )}
    </DetailScreen>
  )
}

function Summary({
  data,
}: {
  data: Extract<FinanceSummary, { state: "ada" }>
}) {
  const bulan = monthKey(data.month)
  const query = bulan === monthKey(new Date()) ? "" : `?bulan=${bulan}`

  return (
    <>
      <Card size="compact" aria-label="Ringkasan keuangan">
        <div className="@container">
          <div className="grid gap-ns-l @3xl:grid-cols-2 @3xl:gap-ns-3xl">
            <div className="flex flex-col justify-center gap-ns-2xs leading-normal">
              <p className="text-caption text-grayscale-text-caption">
                Bagian lembaga (estimasi)
              </p>
              <p className="text-h3 font-bold text-grayscale-text-title">
                {formatRupiah(data.institutionShare)}
              </p>
              <p className="text-caption text-grayscale-text-caption">
                Tagihan siswa dikurangi honor tutor pada periode ini
              </p>
            </div>

            <CardSection
              title="Perhitungan"
              className="border-t border-grayscale-border-default pt-ns-l @3xl:border-t-0 @3xl:border-l @3xl:pt-0 @3xl:pl-ns-3xl"
            >
              <dl className="flex flex-col gap-ns-m leading-normal">
                <div className="flex items-center justify-between gap-ns-m">
                  <dt className="text-subtitle text-grayscale-text-body">
                    Total tagihan siswa
                  </dt>
                  <dd className="text-subtitle font-bold text-grayscale-text-title">
                    {formatRupiah(data.bills.total)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-ns-m">
                  <dt className="text-subtitle text-grayscale-text-body">
                    Total honor tutor
                    {!data.honor.calculated && (
                      <span className="text-caption text-grayscale-text-caption">
                        {" "}
                        (estimasi)
                      </span>
                    )}
                  </dt>
                  <dd className="text-subtitle font-bold text-grayscale-text-negative">
                    −{formatRupiah(data.honor.total)}
                  </dd>
                </div>
                <div
                  aria-hidden="true"
                  className="h-px bg-grayscale-border-disabled"
                />
                <div className="flex items-center justify-between gap-ns-m">
                  <dt className="text-subtitle font-bold text-grayscale-text-title">
                    Bagian lembaga
                  </dt>
                  <dd className="text-body font-bold text-grayscale-text-title">
                    {formatRupiah(data.institutionShare)}
                  </dd>
                </div>
              </dl>
            </CardSection>
          </div>
        </div>
      </Card>

      <RincianTable
        rows={[
          {
            icon: <ReceiptIcon />,
            title: "Tagihan siswa",
            description: `${data.bills.count} tagihan, ${data.bills.lunas} lunas, ${data.bills.sebagian} sebagian, ${data.bills.belum} belum`,
            value: formatRupiahCompact(data.bills.total),
            to: `/pengelola/laporan-keuangan/tagihan${query}`,
          },
          {
            icon: <CreditCardIcon />,
            title: "Pembayaran siswa",
            description: `Diterima ${data.payments.transactions} transaksi, ${data.payments.failed} gagal`,
            value: formatRupiahCompact(data.payments.received),
            to: `/pengelola/laporan-keuangan/tagihan${query}`,
          },
          {
            icon: <UsersIcon />,
            title: "Honor tutor",
            description: `${data.honor.sessions} sesi terverifikasi, ${data.honor.tutors} tutor`,
            value: formatRupiahCompact(data.honor.total),
            to: `/pengelola/keuangan${query}`,
          },
          {
            icon: <WalletIcon />,
            title: "Pembayaran honor",
            description: `Dibayar ${data.honorPaid.tutors} dari ${data.honor.tutors} tutor`,
            value: formatRupiahCompact(data.honorPaid.amount),
            to: `/pengelola/keuangan${query}`,
          },
        ]}
      />
      <TariffSection />
    </>
  )
}

type RincianRow = {
  icon: React.ReactNode
  title: string
  description: string
  value: string
  to: string
}

function RincianTable({ rows }: { rows: RincianRow[] }) {
  return (
    <section className="flex flex-col gap-ns-m">
      <h2 className="text-body leading-normal font-bold text-grayscale-text-title">
        Telusuri rincian
      </h2>
      <DashboardList className="lg:hidden">
        {rows.map((row) => (
          <ListItem
            key={row.title}
            icon={row.icon}
            title={row.title}
            description={row.description}
            trailingText={row.value}
            chevron
            render={<Link to={row.to} />}
          />
        ))}
      </DashboardList>
      <div className="max-lg:hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Rincian</TableHead>
              <TableHead>Keterangan</TableHead>
              <TableHead className="text-right">Nilai</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.title}>
                <TableCell>
                  <Link
                    to={row.to}
                    className="inline-flex items-center gap-ns-s font-bold text-primary-text-primary hover:underline"
                  >
                    <span aria-hidden="true" className="[&>svg]:size-5">
                      {row.icon}
                    </span>
                    {row.title}
                  </Link>
                </TableCell>
                <TableCell className="text-grayscale-text-caption">
                  {row.description}
                </TableCell>
                <TableCell className="text-right font-bold text-grayscale-text-title">
                  {row.value}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </section>
  )
}

function TariffSection() {
  const { data } = useQuery(allSessionTypesQuery())
  const active = (data ?? []).filter((type) => type.isActive)
  const description = !data
    ? "Durasi, tarif per sesi, dan honor tutor"
    : active.length === 0
      ? "Belum diisi: pendaftaran dan tagihan belum bisa dibuat"
      : active
          .map(
            (type) =>
              `${type.name} ${formatRupiahCompact(type.pricePerSession)}`
          )
          .join(", ")

  return (
    <section className="flex flex-col gap-ns-m">
      <h2 className="text-body leading-normal font-bold text-grayscale-text-title">
        Pengaturan tagihan
      </h2>
      <DashboardList>
        <ListItem
          icon={<TagIcon />}
          title="Jenis sesi"
          description={description}
          chevron
          render={<Link to="/pengelola/laporan-keuangan/jenis-sesi" />}
        />
      </DashboardList>
    </section>
  )
}

export { LaporanKeuangan }
