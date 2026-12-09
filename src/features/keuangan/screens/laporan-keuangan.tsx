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
import {
  monthKey,
  financeSummaryQuery,
  tariffsQuery,
} from "@/features/keuangan/api"
import type { FinanceSummary } from "@/types/keuangan"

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
    <div className="contents lg:grid lg:items-start lg:gap-x-ns-4xl wide:grid-cols-[minmax(0,1fr)_420px]">
      <div className="contents lg:flex lg:flex-col lg:gap-ns-2xl">
        <section
          aria-label="Bagian lembaga"
          className="flex flex-col gap-ns-2xs rounded-(--comp-radius-md) border border-grayscale-border-default bg-grayscale-surface-default p-ns-l leading-normal"
        >
          <p className="text-caption text-grayscale-text-caption">
            Bagian lembaga (estimasi)
          </p>
          <p className="text-h3 font-bold text-grayscale-text-title">
            {formatRupiah(data.institutionShare)}
          </p>
          <p className="text-caption text-grayscale-text-caption">
            Tagihan siswa dikurangi honor tutor pada periode ini
          </p>
        </section>

        <section className="flex flex-col gap-ns-m">
          <h2 className="text-body leading-normal font-bold text-grayscale-text-title">
            Perhitungan
          </h2>
          <div className="flex flex-col gap-ns-m rounded-(--comp-radius-md) border border-grayscale-border-default bg-grayscale-surface-default p-ns-l leading-normal">
            <dl className="flex flex-col gap-ns-m">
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
                      · estimasi
                    </span>
                  )}
                </dt>
                <dd className="text-subtitle font-bold text-grayscale-text-negative">
                  −{formatRupiah(data.honor.total)}
                </dd>
              </div>
            </dl>
            <div
              aria-hidden="true"
              className="h-px bg-grayscale-border-disabled"
            />
            <div className="flex items-center justify-between gap-ns-m">
              <span className="text-subtitle font-bold text-grayscale-text-title">
                Bagian lembaga
              </span>
              <span className="text-body font-bold text-grayscale-text-title">
                {formatRupiah(data.institutionShare)}
              </span>
            </div>
          </div>
        </section>
      </div>

      <div className="contents lg:flex lg:flex-col lg:gap-ns-2xl">
        <RincianTable
          rows={[
            {
              icon: <ReceiptIcon />,
              title: "Tagihan siswa",
              description: `${data.bills.count} tagihan · ${data.bills.lunas} lunas · ${data.bills.sebagian} sebagian · ${data.bills.belum} belum`,
              value: formatRupiahCompact(data.bills.total),
              to: `/pengelola/laporan-keuangan/tagihan${query}`,
            },
            {
              icon: <CreditCardIcon />,
              title: "Pembayaran siswa",
              description: `Diterima · ${data.payments.transactions} transaksi · ${data.payments.failed} gagal`,
              value: formatRupiahCompact(data.payments.received),
              to: `/pengelola/laporan-keuangan/tagihan${query}`,
            },
            {
              icon: <UsersIcon />,
              title: "Honor tutor",
              description: `${data.honor.sessions} sesi terverifikasi · ${data.honor.tutors} tutor`,
              value: formatRupiahCompact(data.honor.total),
              to: `/pengelola/keuangan${query}`,
            },
            {
              icon: <WalletIcon />,
              title: "Pembayaran honor",
              description: `Dibayar · ${data.honorPaid.tutors} dari ${data.honor.tutors} tutor`,
              value: formatRupiahCompact(data.honorPaid.amount),
              to: `/pengelola/keuangan${query}`,
            },
          ]}
        />
        <TariffSection />
      </div>
    </div>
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
    </section>
  )
}

function TariffSection() {
  const { data } = useQuery(tariffsQuery())
  const levelRates = (data ?? []).filter((r) => !r.subject)
  const special = (data ?? []).length - levelRates.length
  const description = !data
    ? "Harga satu sesi les yang ditagihkan ke wali"
    : levelRates.length === 0
      ? "Belum diisi · tagihan belum bisa diterbitkan"
      : [
          levelRates
            .map((r) => `${r.level} ${formatRupiahCompact(r.pricePerSession)}`)
            .join(" · "),
          special > 0 && `${special} tarif khusus`,
        ]
          .filter(Boolean)
          .join(" · ")

  return (
    <section className="flex flex-col gap-ns-m">
      <h2 className="text-body leading-normal font-bold text-grayscale-text-title">
        Pengaturan tagihan
      </h2>
      <DashboardList>
        <ListItem
          icon={<TagIcon />}
          title="Tarif per sesi"
          description={description}
          chevron
          render={<Link to="/pengelola/laporan-keuangan/tarif" />}
        />
      </DashboardList>
    </section>
  )
}

export { LaporanKeuangan }
