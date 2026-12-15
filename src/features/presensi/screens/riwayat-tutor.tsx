import { BookOpenIcon } from "lucide-react"
import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { format } from "date-fns"
import { id as localeId } from "date-fns/locale"
import { useSearchParams } from "react-router"

import { TabScreen, DataState, FilterBar } from "@/components"
import {
  DashboardSection,
  NotificationButton,
} from "@/features/dashboard/components"

import { useTutorUnreadNotifications } from "@/features/notifikasi/hooks"
import { tutorHistoryQuery } from "@/features/presensi/api"
import { HistoryTable } from "@/features/presensi/components"
import { getErrorMessage } from "@/lib/api"
import type { TutorHistory } from "@/types/presensi"
import { parseMonth } from "@/lib/format"
import { cn } from "@/lib/styles"

const monthKey = (d: Date) => format(d, "yyyy-MM")
const monthLabel = (d: Date) => format(d, "MMMM yyyy", { locale: localeId })
const ALL = "semua"

function RiwayatTutor() {
  const [params, setParams] = useSearchParams()
  const month = parseMonth(params.get("bulan"))
  const student = params.get("siswa")

  const query = useQuery({
    ...tutorHistoryQuery(month, student),
    placeholderData: keepPreviousData,
  })
  const data = query.data
  const unread = useTutorUnreadNotifications()

  const pills = data && (
    <FilterBar
      sheetTitle="Filter riwayat"
      filters={[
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
        {
          id: "siswa",
          label: "Siswa",
          value: data.student ?? ALL,
          defaultValue: ALL,
          options: [
            { value: ALL, label: "Semua" },
            ...data.students.map((name) => ({ value: name, label: name })),
          ],
          searchPlaceholder: "Cari siswa…",
        },
      ]}
      onChange={(patch) => {
        const next = new URLSearchParams(params)
        for (const [key, value] of Object.entries(patch)) {
          if (value && value !== ALL) next.set(key, value as string)
          else next.delete(key)
        }
        if (!next.get("bulan")) next.set("bulan", monthKey(data.month))
        setParams(next, { replace: true })
      }}
    />
  )

  return (
    <TabScreen
      title="Riwayat"
      desktopTitle="Riwayat Les"
      action={<NotificationButton to="/tutor/notifikasi" unread={unread} />}
      desktopHeader="page"
      desktopHeaderActions={pills}
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat riwayat les…" />
      ) : query.isError ? (
        <DataState
          state="error"
          title="Riwayat gagal dimuat"
          description={getErrorMessage(query.error)}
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
          <div className="lg:hidden">{pills}</div>

          {data.sessions.length > 0 ? (
            <div className="flex flex-col gap-ns-2xl lg:gap-ns-3xl">
              <SummaryCard data={data} />
              <DashboardSection title="Riwayat sesi">
                <HistoryTable
                  key={`${monthKey(data.month)}-${data.student ?? ALL}`}
                  sessions={data.sessions}
                />
              </DashboardSection>
            </div>
          ) : (
            <DataState
              state="empty"
              icon={<BookOpenIcon />}
              title="Belum ada sesi"
              description={`Belum ada sesi les ${data.student ? `bersama ${data.student} ` : ""}di ${monthLabel(data.month)}.`}
            />
          )}
        </div>
      ) : null}
    </TabScreen>
  )
}

function SummaryCard({ data }: { data: TutorHistory }) {
  const { held, cancelled, studentCount, byStudent } = data.summary
  const notes = [
    !data.student && `${studentCount} siswa`,
    cancelled > 0 && `${cancelled} sesi tidak terlaksana`,
  ].filter(Boolean)

  return (
    <section
      aria-label="Ringkasan riwayat"
      className="flex flex-col gap-ns-l rounded-(--comp-radius-md) border border-grayscale-border-default bg-grayscale-surface-default p-ns-l leading-normal lg:flex-row lg:items-center lg:justify-between lg:gap-ns-4xl lg:px-ns-2xl lg:py-ns-xl"
    >
      <div className="flex flex-col gap-ns-xs">
        <p className="text-body font-bold text-grayscale-text-title lg:text-headline">
          {held} sesi terlaksana di{" "}
          {format(data.month, "MMMM", { locale: localeId })}
        </p>
        {notes.length > 0 && (
          <p className="text-caption text-grayscale-text-caption lg:text-subtitle">
            {notes.join(", ")}
          </p>
        )}
      </div>
      {byStudent.length > 0 && (
        <dl className="grid grid-cols-2 gap-x-ns-4xl gap-y-ns-m text-subtitle lg:flex lg:gap-ns-4xl">
          {byStudent.map(({ name, count }) => (
            <div key={name} className="flex flex-col gap-ns-2xs">
              <dt className="text-caption text-grayscale-text-caption">
                {name}
              </dt>
              <dd className="font-bold text-grayscale-text-title">
                {count} sesi
              </dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  )
}

export { RiwayatTutor }
