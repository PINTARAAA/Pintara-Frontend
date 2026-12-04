import { ClipboardCheckIcon } from "lucide-react"
import * as React from "react"
import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { format } from "date-fns"
import { id as localeId } from "date-fns/locale"
import { Link, useSearchParams } from "react-router"

import {
  Link as TextLink,
  DetailScreen,
  DataState,
  FilterBar,
  ListItem,
  StackedProgressBar,
} from "@/components"
import {
  DashboardList,
  DashboardSection,
  ExpandableList,
} from "@/features/dashboard/components"
import { attendanceStatusQuery } from "@/features/presensi/api"
import { getErrorMessage } from "@/lib/api"
import type { AttendanceStatusOverview, TutorSession } from "@/types/presensi"
import { sessionTitle } from "@/features/presensi/lib"
import { formatDayMonth, formatWeekdayDate, parseMonth } from "@/lib/format"
import { cn } from "@/lib/styles"

/*
 * T3 · Status Presensi (tutor) · Figma "Status Presensi / Ringkasan" dan
 * "Status Presensi / Kosong".
 *
 * Pil bulan → kartu ringkasan (x dari y terkumpul, jumlah masuk honor,
 * Stacked progress bar + legenda) → Dikeberatan wali · Menunggu validasi
 * wali · Belum dikumpulkan (ketuk → isi presensi) · Terverifikasi (2
 * terbaru, "Lihat semua n" untuk membuka sisanya). Bulan di ?bulan=YYYY-MM.
 *
 * Desktop (≥ lg, frame "… (Desktop)"): halaman putih, Page header (kembali
 * "Presensi", judul) dengan pil bulan di kanan. Dikeberatan · Menunggu ·
 * Belum dikumpulkan di kolom utama; ringkasan + Terverifikasi 420px di kanan
 * (jarak 40, gap 24). Kosong: kartu Data state di tengah halaman.
 */
const monthKey = (d: Date) => format(d, "yyyy-MM")
const monthLabel = (d: Date) => format(d, "MMMM yyyy", { locale: localeId })
const VERIFIED_PREVIEW = 2

function StatusPresensi() {
  const [params, setParams] = useSearchParams()
  const month = parseMonth(params.get("bulan"))
  const query = useQuery({
    ...attendanceStatusQuery(month),
    placeholderData: keepPreviousData,
  })
  const data = query.data
  const isEmpty = data?.total === 0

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
      onChange={({ value }) =>
        setParams({ bulan: value as string }, { replace: true })
      }
    />
  )

  return (
    <DetailScreen
      title="Status Presensi"
      desktopHeader="page"
      backLabel="Presensi"
      backTo="/tutor/presensi"
      desktopWidth="wide"
      desktopHeaderActions={periodPill}
      /* Kosong: isi mengisi sisa halaman agar kartu tepat di tengah */
      className={cn("gap-ns-2xl lg:pt-ns-3xl", isEmpty && "lg:flex-1")}
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat status presensi…" />
      ) : query.isError ? (
        <DataState
          state="error"
          title="Status presensi gagal dimuat"
          description={getErrorMessage(query.error)}
          action={{ label: "Coba lagi", onClick: () => query.refetch() }}
        />
      ) : data ? (
        <div
          aria-busy={query.isPlaceholderData}
          className={cn(
            "flex flex-1 flex-col gap-ns-2xl transition-opacity",
            query.isPlaceholderData && "opacity-60"
          )}
        >
          {/* Desktop: pil bulan pindah ke Page header */}
          <div className="flex lg:hidden">{periodPill}</div>

          {isEmpty ? (
            <div className="flex flex-col lg:flex-1 lg:justify-center">
              <DataState
                state="empty"
                icon={<ClipboardCheckIcon />}
                title="Belum ada presensi"
                description={`Presensi ${monthLabel(data.month)} akan muncul setelah Anda mengisi sesi pertama.`}
              />
            </div>
          ) : (
            <StatusContent data={data} />
          )}
        </div>
      ) : null}
    </DetailScreen>
  )
}

function StatusContent({ data }: { data: AttendanceStatusOverview }) {
  const [showAllVerified, setShowAllVerified] = React.useState(false)
  const collected = data.total - data.notCollected.length
  const verified = showAllVerified
    ? data.verified
    : data.verified.slice(0, VERIFIED_PREVIEW)

  const detailLink = (s: TutorSession) => (
    <Link to={`/tutor/presensi/status/${s.id}`} />
  )

  return (
    /*
     * Mobile: urutan DOM (ringkasan · keberatan · menunggu · belum ·
     * terverifikasi). Desktop: grid, tiga daftar di kolom kiri membentang dua
     * baris; ringkasan + Terverifikasi di kanan.
     */
    <div className="contents lg:grid wide:grid-cols-[minmax(0,1fr)_420px] wide:grid-rows-[auto_1fr] lg:items-start lg:gap-x-ns-4xl lg:gap-y-ns-2xl">
      <section
        aria-label="Ringkasan presensi"
        className="flex flex-col gap-ns-m rounded-(--comp-radius-md) border border-grayscale-border-default bg-grayscale-surface-default p-ns-l wide:col-start-2 wide:row-start-1"
      >
        <div className="flex flex-col gap-ns-s leading-normal">
          <p className="text-body font-bold text-grayscale-text-title">
            {collected} dari {data.total} presensi terkumpul
          </p>
          <p className="text-caption text-grayscale-text-caption">
            {data.verified.length} sudah masuk perhitungan honor
          </p>
        </div>
        <StackedProgressBar
          total={data.total}
          showLegend
          remainderLabel="Belum dikumpulkan"
          segments={[
            {
              label: "Terverifikasi",
              value: data.verified.length,
              tone: "success",
            },
            {
              label: "Menunggu wali",
              value: data.waiting.length,
              tone: "warning",
            },
            { label: "Keberatan", value: data.disputed.length, tone: "error" },
          ]}
        />
      </section>

      <div className="contents wide:col-start-1 wide:row-span-2 wide:row-start-1 lg:flex lg:flex-col lg:gap-ns-2xl">
        {data.disputed.length > 0 && (
          <DashboardSection title="Dikeberatan wali">
            <ExpandableList
              key={monthKey(data.month)}
              items={data.disputed}
              renderItem={(s) => (
                <ListItem
                  key={s.id}
                  title={sessionTitle(s)}
                  description={`${formatWeekdayDate(s.start)} · "${shorten(s.record?.objection?.reason ?? "")}"`}
                  chevron
                  render={detailLink(s)}
                />
              )}
            />
          </DashboardSection>
        )}

        {data.waiting.length > 0 && (
          <DashboardSection title="Menunggu validasi wali">
            <ExpandableList
              key={monthKey(data.month)}
              items={data.waiting}
              renderItem={(s) => (
                <ListItem
                  key={s.id}
                  title={sessionTitle(s)}
                  description={
                    s.record?.held === false
                      ? `${formatWeekdayDate(s.start)} · tidak terlaksana`
                      : `${formatWeekdayDate(s.start)} · diisi ${formatDayMonth(s.record!.submittedAt)}, ${format(s.record!.submittedAt, "HH.mm")}`
                  }
                  chevron
                  render={detailLink(s)}
                />
              )}
            />
          </DashboardSection>
        )}

        {data.notCollected.length > 0 && (
          <DashboardSection title="Belum dikumpulkan">
            <ExpandableList
              key={monthKey(data.month)}
              items={data.notCollected}
              renderItem={(s) => (
                <ListItem
                  key={s.id}
                  title={sessionTitle(s)}
                  description={`${formatWeekdayDate(s.start)} · isi sekarang`}
                  chevron
                  render={<Link to={`/tutor/presensi/${s.id}`} />}
                />
              )}
            />
          </DashboardSection>
        )}
      </div>

      {data.verified.length > 0 && (
        <section className="flex flex-col gap-ns-m wide:col-start-2 wide:row-start-2">
          <div className="flex items-center justify-between gap-ns-s">
            <h2 className="text-body leading-normal font-bold text-grayscale-text-title">
              Terverifikasi
            </h2>
            {data.verified.length > VERIFIED_PREVIEW && (
              <TextLink
                size="sm"
                chevron={!showAllVerified}
                className="-my-ns-s -mr-ns-2xs"
                render={<button type="button" />}
                aria-expanded={showAllVerified}
                onClick={() => setShowAllVerified((v) => !v)}
              >
                {showAllVerified
                  ? "Tampilkan lebih sedikit"
                  : `Lihat semua ${data.verified.length}`}
              </TextLink>
            )}
          </div>
          <DashboardList>
            {verified.map((s) => (
              <ListItem
                key={s.id}
                title={sessionTitle(s)}
                description={formatWeekdayDate(s.start)}
                render={detailLink(s)}
              />
            ))}
          </DashboardList>
        </section>
      )}
    </div>
  )
}

/* Kutipan singkat keberatan: 5 kata pertama + "…" */
function shorten(text: string, words = 5) {
  const parts = text.replace(/[.”"]+$/, "").split(/\s+/)
  return parts.length > words
    ? `${parts
        .slice(0, words)
        .join(" ")
        .replace(/[,;:]$/, "")}…`
    : parts.join(" ")
}

export { StatusPresensi }
