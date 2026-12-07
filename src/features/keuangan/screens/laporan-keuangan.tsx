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

import {
  PeriodSelect,
  UnduhLaporanSheet,
} from "@/features/keuangan/components"
import { parseMonth, formatRupiah, formatRupiahCompact } from "@/lib/format"
import { cn } from "@/lib/styles"

/*
 * P8 · Laporan Keuangan · Figma "Laporan Keuangan / Ringkasan" dan "Kosong".
 *
 * Pil periode → kartu Bagian lembaga (estimasi) → Perhitungan (tagihan −
 * honor) → Telusuri rincian (Tagihan siswa, Pembayaran siswa, Honor tutor,
 * Pembayaran honor). Bilah aksi & ikon kanan atas membuka sheet Unduh
 * laporan. Periode tanpa data → kartu "Belum ada data keuangan".
 * Bulan disimpan di ?bulan=YYYY-MM.
 *
 * Desktop (Figma "… (Desktop)"): Page header tanpa tautan kembali, pil
 * periode + Unduh Laporan di kanan (Kosong: pil saja). Kolom kiri: Bagian
 * lembaga + Perhitungan; kolom kanan 420px: Telusuri rincian (jarak 40).
 * Sheet unduh tampil sebagai dialog di tengah layar.
 */
const monthLabel = (d: Date) => format(d, "MMMM yyyy", { locale: localeId })

function LaporanKeuangan() {
  const [params, setParams] = useSearchParams()
  const month = parseMonth(params.get("bulan"))
  const [sheetOpen, setSheetOpen] = React.useState(false)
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
          /* Ikon unduh khusus mobile; desktop memakai tombol Unduh Laporan */
          <span className="lg:hidden">
            <TopAppBarButton
              label="Unduh laporan keuangan"
              onClick={() => setSheetOpen(true)}
            >
              <DownloadIcon />
            </TopAppBarButton>
          </span>
        )
      }
      footer={
        hasData && (
          <Button size="sm" onClick={() => setSheetOpen(true)}>
            Unduh Laporan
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
            "gap-ns-2xl flex flex-col transition-opacity",
            query.isPlaceholderData && "opacity-60"
          )}
        >
          {/* Desktop: pil periode pindah ke Page header */}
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

      {hasData && (
        <UnduhLaporanSheet
          open={sheetOpen}
          onOpenChange={setSheetOpen}
          months={data.months}
          month={data.month}
        />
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
    /* Desktop: Bagian lembaga + Perhitungan di kiri, Telusuri 420px kanan */
    <div className="lg:gap-x-ns-4xl contents lg:grid wide:grid-cols-[minmax(0,1fr)_420px] lg:items-start">
      <div className="lg:gap-ns-2xl contents lg:flex lg:flex-col">
        <section
          aria-label="Bagian lembaga"
          className="gap-ns-2xs border-grayscale-border-default bg-grayscale-surface-default p-ns-l flex flex-col rounded-(--comp-radius-md) border leading-normal"
        >
          <p className="text-caption text-grayscale-text-caption">
            Bagian lembaga (estimasi)
          </p>
          <p className="text-h3 text-grayscale-text-title font-bold">
            {formatRupiah(data.institutionShare)}
          </p>
          <p className="text-caption text-grayscale-text-caption">
            Tagihan siswa dikurangi honor tutor pada periode ini
          </p>
        </section>

        <section className="gap-ns-m flex flex-col">
          <h2 className="text-body text-grayscale-text-title leading-normal font-bold">
            Perhitungan
          </h2>
          <div className="gap-ns-m border-grayscale-border-default bg-grayscale-surface-default p-ns-l flex flex-col rounded-(--comp-radius-md) border leading-normal">
            <dl className="gap-ns-m flex flex-col">
              <div className="gap-ns-m flex items-center justify-between">
                <dt className="text-subtitle text-grayscale-text-body">
                  Total tagihan siswa
                </dt>
                <dd className="text-subtitle text-grayscale-text-title font-bold">
                  {formatRupiah(data.bills.total)}
                </dd>
              </div>
              <div className="gap-ns-m flex items-center justify-between">
                <dt className="text-subtitle text-grayscale-text-body">
                  Total honor tutor
                  {!data.honor.calculated && (
                    <span className="text-caption text-grayscale-text-caption">
                      {" "}
                      · estimasi
                    </span>
                  )}
                </dt>
                <dd className="text-subtitle text-grayscale-text-negative font-bold">
                  −{formatRupiah(data.honor.total)}
                </dd>
              </div>
            </dl>
            <div
              aria-hidden="true"
              className="bg-grayscale-border-disabled h-px"
            />
            <div className="gap-ns-m flex items-center justify-between">
              <span className="text-subtitle text-grayscale-text-title font-bold">
                Bagian lembaga
              </span>
              <span className="text-body text-grayscale-text-title font-bold">
                {formatRupiah(data.institutionShare)}
              </span>
            </div>
          </div>
        </section>
      </div>

      <div className="lg:gap-ns-2xl contents lg:flex lg:flex-col">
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

/* "Telusuri rincian" sebagai tabel: tiap baris membuka rincian terkait */
function RincianTable({ rows }: { rows: RincianRow[] }) {
  return (
    <section className="gap-ns-m flex flex-col">
      <h2 className="text-body text-grayscale-text-title leading-normal font-bold">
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
                  className="gap-ns-s inline-flex items-center font-bold text-primary-text-primary hover:underline"
                >
                  <span
                    aria-hidden="true"
                    className="[&>svg]:size-5"
                  >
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

/*
 * #42 · Tarif per sesi ke wali. Belum ada frame Figma; dipakai saat tagihan
 * diterbitkan, jadi ditaruh di layar ini bersama rincian keuangan.
 */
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
    <section className="gap-ns-m flex flex-col">
      <h2 className="text-body text-grayscale-text-title leading-normal font-bold">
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
