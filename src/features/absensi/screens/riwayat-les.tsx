import { BookOpenIcon } from "lucide-react"
import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { format } from "date-fns"
import { id as localeId } from "date-fns/locale"
import { Link, useSearchParams } from "react-router"

import { DetailScreen, DataState, FilterBar } from "@/components"
import { lessonHistoryQuery } from "@/features/absensi/api"
import { RiwayatTable } from "@/features/absensi/components"
import {
  displayStatusOf,
  type SessionDisplayStatus,
} from "@/features/absensi/lib"
import type { AttendanceSession, LessonHistory } from "@/types/absensi"
import {
  DashboardSection,
  isNoStudentError,
  NoStudentState,
} from "@/features/dashboard/components"
import { formatShortWeekdayDate, parseMonth } from "@/lib/format"
import { cn } from "@/lib/styles"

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
      desktopHeaderActions={filters}
      className="gap-ns-2xl lg:pt-ns-3xl"
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat riwayat les…" />
      ) : isNoStudentError(query.error, studentId) ? (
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
          <div className="lg:hidden">{filters}</div>

          {data.sessions.length > 0 ? (
            <>
              <DashboardSection title={`Ringkasan ${monthLabel(data.month)}`}>
                <SummaryStats data={data} />
              </DashboardSection>
              <DashboardSection title="Riwayat sesi">
                <RiwayatTable
                  key={`${data.studentId}-${monthKey(data.month)}`}
                  items={data.sessions}
                  showStudent={false}
                  basePath="/wali/riwayat"
                  showSummary={false}
                />
              </DashboardSection>
            </>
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

function SummaryStats({ data }: { data: LessonHistory }) {
  const { held, cancelled, upcoming, bySubject } = data.summary
  const byStatus = (status: SessionDisplayStatus) =>
    data.sessions.filter((session) => displayStatusOf(session) === status)
  const describe = (list: AttendanceSession[], pick: "first" | "last") => {
    const session = pick === "first" ? list[list.length - 1] : list[0]
    if (!session) return undefined
    const more = list.length > 1 ? ` dan ${list.length - 1} lainnya` : ""
    return `${session.subject}, ${formatShortWeekdayDate(session.start)}${more}`
  }
  const pending = byStatus("belum_divalidasi")
  const stats: {
    label: string
    value: number
    note?: string
    to?: string
  }[] = [
    {
      label: "Terlaksana",
      value: held,
      note: bySubject.map((s) => `${s.subject} ${s.count}`).join(", "),
    },
    {
      label: "Terjadwal",
      value: upcoming,
      note: describe(byStatus("terjadwal"), "first"),
    },
    {
      label: "Perlu validasi",
      value: pending.length,
      note: describe(pending, "last"),
      to: "/wali/absensi",
    },
    {
      label: "Keberatan",
      value: byStatus("keberatan").length,
      note: describe(byStatus("keberatan"), "last"),
    },
    {
      label: "Tidak terlaksana",
      value: cancelled,
      note: describe(byStatus("tidak_terlaksana"), "last"),
    },
  ].filter((stat, index) => index < 2 || stat.value > 0)

  return (
    <section
      aria-label="Ringkasan bulan ini"
      className="grid grid-cols-2 gap-ns-m sm:grid-cols-[repeat(auto-fit,minmax(11rem,1fr))]"
    >
      {stats.map(({ label, value, note, to }) => {
        const className =
          "flex flex-col gap-ns-2xs rounded-(--comp-radius-md) border border-grayscale-border-default bg-grayscale-surface-default p-ns-l leading-normal"
        const body = (
          <>
            <p className="text-subtitle text-grayscale-text-caption">{label}</p>
            <p className="text-headline font-bold text-grayscale-text-title">
              {value}
            </p>
            {note && (
              <p className="text-caption text-grayscale-text-caption">{note}</p>
            )}
          </>
        )
        return to && value > 0 ? (
          <Link
            key={label}
            to={to}
            className={cn(
              className,
              "transition-colors hover:bg-primary-surface-subtitle"
            )}
          >
            {body}
          </Link>
        ) : (
          <div key={label} className={className}>
            {body}
          </div>
        )
      })}
    </section>
  )
}

export { RiwayatLes }
