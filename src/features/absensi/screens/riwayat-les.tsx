import { BookOpenIcon } from "lucide-react"
import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { format } from "date-fns"
import { id as localeId } from "date-fns/locale"
import { Link, useSearchParams } from "react-router"

import {
  DetailScreen,
  StatusBadge,
  DataState,
  ListItem,
  FilterBar,
} from "@/components"
import { lessonHistoryQuery } from "@/features/absensi/api"
import type { LessonHistory } from "@/types/absensi"
import {
  DashboardSection,
  ExpandableList,
  isNoStudentError,
  NoStudentState,
} from "@/features/dashboard/components"
import { formatShortWeekdayDate, parseMonth } from "@/lib/format"
import { cn } from "@/lib/styles"

/*
 * W7 · Riwayat Les (wali) · Figma "Riwayat Les / Wali"
 *
 * Filter pil anak + bulan → kartu ringkasan (sesi terlaksana, tidak
 * terlaksana, sisa jadwal bulan ini, jumlah per mapel) → "Riwayat sesi"
 * (List item tanpa ikon + Badge presensi; sesi batal tanpa badge).
 * Filter disimpan di ?siswa=…&bulan=YYYY-MM.
 *
 * Desktop (≥ lg, frame "Riwayat Les / Wali (Desktop)"): halaman putih,
 * Page header "Riwayat Les" tanpa tautan kembali dengan pil filter di kanan;
 * "Riwayat sesi" di kolom utama dan kartu ringkasan 380px di kanan (jarak 32)
 * dengan heading "Riwayat Sesi Terlaksana" (khusus desktop, di luar Figma).
 *
 * Riwayat sesi menampilkan 5 sesi pertama + "Lihat selengkapnya" agar
 * halaman tidak perlu digulir panjang (tambahan di luar Figma).
 */
const monthKey = (d: Date) => format(d, "yyyy-MM")
const monthLabel = (d: Date) => format(d, "MMMM yyyy", { locale: localeId })

function RiwayatLes() {
  const [params, setParams] = useSearchParams()
  const studentId = params.get("siswa") ?? undefined
  const month = parseMonth(params.get("bulan"))
  const query = useQuery({
    ...lessonHistoryQuery(studentId, month),
    placeholderData: keepPreviousData,
  })
  const data = query.data

  /* Anak + Periode → Filter button (Figma W7 "Riwayat Les / Wali") */
  const filters = data && (
    <FilterBar
      sheetTitle="Filter riwayat"
      filters={[
        {
          id: "siswa",
          label: "Anak",
          value: data.studentId,
          options: data.students.map((s) => ({ value: s.id, label: s.name })),
        },
        {
          id: "bulan",
          label: "Periode",
          value: monthKey(data.month),
          defaultValue: monthKey(data.months[0] ?? data.month),
          options: data.months.map((m) => ({
            value: monthKey(m),
            label: monthLabel(m),
          })),
        },
      ]}
      onChange={(patch) => {
        const next = new URLSearchParams(params)
        for (const [key, value] of Object.entries(patch)) {
          next.set(key, value as string)
        }
        /* Ganti anak → kembali ke bulan berjalan (kecuali bulan ikut dipilih) */
        if (patch.siswa && !patch.bulan) next.delete("bulan")
        setParams(next, { replace: true })
      }}
    />
  )

  return (
    <DetailScreen
      title="Riwayat Les"
      desktopHeader="page"
      backLabel={null}
      desktopWidth="wide"
      desktopHeaderActions={
        filters
      }
      className="gap-ns-2xl lg:pt-ns-3xl"
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat riwayat les…" />
      ) : isNoStudentError(query.error, studentId) ? (
        /* BUG-18: wali belum punya anak */
        <NoStudentState description="Riwayat sesi les akan tampil di sini setelah anak Anda mulai les." />
      ) : query.isError ? (
        <DataState
          state="error"
          title="Riwayat gagal dimuat"
          description="Periksa koneksi Anda, lalu coba lagi."
          action={{ label: "Coba lagi", onClick: () => query.refetch() }}
        />
      ) : data ? (
        <div
          aria-busy={query.isPlaceholderData}
          className={cn(
            "flex flex-col gap-ns-2xl transition-opacity",
            query.isPlaceholderData && "opacity-60"
          )}
        >
          {/* Desktop: filter pindah ke Page header */}
          <div className="lg:hidden">{filters}</div>

          {data.sessions.length > 0 ? (
            /*
             * Mobile: ringkasan lalu daftar (urutan DOM). Desktop: grid,
             * daftar di kolom kiri, ringkasan 380px di kanan.
             */
            <div className="contents lg:grid wide:grid-cols-[minmax(0,1fr)_23.75rem] lg:items-start lg:gap-ns-3xl">
              {/*
               * Desktop: heading di atas ringkasan agar sejajar dengan
               * judul "Riwayat sesi" di kolom kiri (mobile tanpa heading)
               */}
              <div className="contents wide:col-start-2 wide:row-start-1 lg:flex lg:flex-col lg:gap-ns-m">
                <h2 className="hidden text-body leading-normal font-bold text-grayscale-text-title lg:block">
                  Riwayat Sesi Terlaksana
                </h2>
                <SummaryCard data={data} />
              </div>
              <DashboardSection
                title="Riwayat sesi"
                className="wide:col-start-1 wide:row-start-1"
              >
                <ExpandableList
                  /* Filter berubah → daftar kembali ringkas */
                  key={`${data.studentId}-${monthKey(data.month)}`}
                  items={data.sessions}
                  renderItem={(session) => (
                    <ListItem
                      key={session.id}
                      title={`${session.subject} · ${formatShortWeekdayDate(session.start)}`}
                      description={
                        session.cancelReason
                          ? `Tidak terlaksana · ${session.cancelReason}`
                          : session.topic
                      }
                      badge={
                        session.cancelReason ? undefined : (
                          <StatusBadge
                            category="presensi"
                            status={session.status}
                          />
                        )
                      }
                      render={<Link to={`/wali/riwayat/${session.id}`} />}
                    />
                  )}
                />
              </DashboardSection>
            </div>
          ) : (
            <DataState
              state="empty"
              icon={<BookOpenIcon />}
              title="Belum ada sesi"
              description={`Belum ada sesi les di ${monthLabel(data.month)}.`}
            />
          )}
        </div>
      ) : null}
    </DetailScreen>
  )
}

/* Kartu ringkasan: padding 16, gap 12, garis pemisah, baris per mapel */
function SummaryCard({
  data,
  className,
}: {
  data: LessonHistory
  className?: string
}) {
  const { held, cancelled, upcoming, bySubject } = data.summary
  const notes = [
    cancelled > 0 && `${cancelled} tidak terlaksana`,
    upcoming > 0 && `${upcoming} sesi lagi terjadwal bulan ini`,
  ].filter(Boolean)

  return (
    <section
      aria-label="Ringkasan bulan ini"
      className={cn(
        "flex flex-col gap-ns-m rounded-(--comp-radius-md) border border-grayscale-border-default bg-grayscale-surface-default p-ns-l leading-normal",
        className
      )}
    >
      <div className="flex flex-col gap-ns-2xs">
        <p className="text-body font-bold text-grayscale-text-title">
          {held} sesi terlaksana di{" "}
          {format(data.month, "MMMM", { locale: localeId })}
        </p>
        {notes.length > 0 && (
          <p className="text-caption text-grayscale-text-caption">
            {notes.join(" · ")}
          </p>
        )}
      </div>
      {bySubject.length > 0 && (
        <>
          <div
            aria-hidden="true"
            className="h-px bg-grayscale-border-disabled"
          />
          <dl className="flex flex-col gap-ns-m text-subtitle">
            {bySubject.map(({ subject, count }) => (
              <div
                key={subject}
                className="flex items-start justify-between gap-ns-m"
              >
                <dt className="text-grayscale-text-body">{subject}</dt>
                <dd className="font-bold text-grayscale-text-title">
                  {count} sesi
                </dd>
              </div>
            ))}
          </dl>
        </>
      )}
    </section>
  )
}

export { RiwayatLes }
