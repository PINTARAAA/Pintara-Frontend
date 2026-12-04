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
  FilterBar,
  ListItem,
  TopAppBarButton,
} from "@/components"
import { DashboardList } from "@/features/dashboard/components"
import {
  monthKey,
  financeSummaryQuery,
  tariffsQuery,
} from "@/features/keuangan/api"
import type { FinanceSummary } from "@/types/keuangan"

import { UnduhLaporanSheet } from "@/features/keuangan/components"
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
    <FilterBar
      showClearAll={false}
      sheetTitle="Periode"
      filters={[
        {
          id: "value",
          label: "Periode",
          value: monthKey(data.month),
          defaultValue: monthKey(data.months[0] ?? data.month),
          options: data.months.map((m) => ({
            value: monthKey(m),
            label: monthLabel(m),
          })),
        },
      ]}
      onChange={({ value }) => setMonth(value as string)}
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
          <Button onClick={() => setSheetOpen(true)}>Unduh Laporan</Button>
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
      <section className="gap-ns-m flex flex-col">
        <h2 className="text-body text-grayscale-text-title leading-normal font-bold">
          Telusuri rincian
        </h2>
        <DashboardList>
          <ListItem
            icon={<ReceiptIcon />}
            title="Tagihan siswa"
            description={`${data.bills.count} tagihan · ${data.bills.lunas} lunas · ${data.bills.sebagian} sebagian · ${data.bills.belum} belum`}
            trailingText={formatRupiahCompact(data.bills.total)}
            chevron
            render={<Link to={`/pengelola/laporan-keuangan/tagihan${query}`} />}
          />
          <ListItem
            icon={<CreditCardIcon />}
            title="Pembayaran siswa"
            description={`Diterima · ${data.payments.transactions} transaksi · ${data.payments.failed} gagal`}
            trailingText={formatRupiahCompact(data.payments.received)}
            chevron
            render={<Link to={`/pengelola/laporan-keuangan/tagihan${query}`} />}
          />
          <ListItem
            icon={<UsersIcon />}
            title="Honor tutor"
            description={`${data.honor.sessions} sesi terverifikasi · ${data.honor.tutors} tutor`}
            trailingText={formatRupiahCompact(data.honor.total)}
            chevron
            render={<Link to={`/pengelola/keuangan${query}`} />}
          />
          <ListItem
            icon={<WalletIcon />}
            title="Pembayaran honor"
            description={`Dibayar · ${data.honorPaid.tutors} dari ${data.honor.tutors} tutor`}
            trailingText={formatRupiahCompact(data.honorPaid.amount)}
            chevron
            render={<Link to={`/pengelola/keuangan${query}`} />}
          />
        </DashboardList>
      </section>
      <TariffSection />
      </div>
    </div>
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
