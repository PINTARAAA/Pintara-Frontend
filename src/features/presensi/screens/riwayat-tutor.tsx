import { BookOpenIcon } from "lucide-react"
import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { format } from "date-fns"
import { id as localeId } from "date-fns/locale"
import { Link, useSearchParams } from "react-router"

import {
  TabScreen,
  StatusBadge,
  DataState,
  FilterBar,
  ListItem,
} from "@/components"
import {
  DashboardSection,
  ExpandableList,
  NotificationButton,
} from "@/features/dashboard/components"

import { useTutorUnreadNotifications } from "@/features/notifikasi/hooks"
import { tutorHistoryQuery } from "@/features/presensi/api"
import { getErrorMessage } from "@/lib/api"
import type { TutorHistory, TutorSession } from "@/types/presensi"
import { firstName, parseMonth, formatShortWeekdayDate } from "@/lib/format"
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
            <div className="flex flex-col gap-ns-2xl lg:grid lg:items-start lg:gap-x-ns-4xl wide:grid-cols-[minmax(0,1fr)_380px]">
              <SummaryCard
                data={data}
                className="wide:col-start-2 wide:row-start-1"
              />
              <DashboardSection
                title="Riwayat sesi"
                className="wide:col-start-1 wide:row-start-1"
              >
                <ExpandableList
                  key={`${monthKey(data.month)}-${data.student ?? ALL}`}
                  items={data.sessions}
                  renderItem={(s) => <HistoryItem key={s.id} session={s} />}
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

function HistoryItem({ session }: { session: TutorSession }) {
  const record = session.record
  const description = !record
    ? "belum diisi"
    : !record.held
      ? "tidak terlaksana"
      : (record.topic ?? "")

  return (
    <ListItem
      title={`${firstName(session.student.name)} · ${session.subject}`}
      description={`${formatShortWeekdayDate(session.start)} · ${description}`}
      badge={
        <StatusBadge
          category="presensi"
          status={record ? record.validation : "belum_dikumpulkan"}
        />
      }
      render={
        <Link
          to={
            record
              ? `/tutor/presensi/status/${session.id}`
              : `/tutor/presensi/${session.id}`
          }
        />
      }
    />
  )
}

function SummaryCard({
  data,
  className,
}: {
  data: TutorHistory
  className?: string
}) {
  const { held, cancelled, studentCount, byStudent } = data.summary
  const notes = [
    !data.student && `${studentCount} siswa`,
    cancelled > 0 && `${cancelled} sesi tidak terlaksana`,
  ].filter(Boolean)

  return (
    <section
      aria-label="Ringkasan riwayat"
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
      {byStudent.length > 0 && (
        <>
          <div
            aria-hidden="true"
            className="h-px bg-grayscale-border-disabled"
          />
          <dl className="flex flex-col gap-ns-m text-subtitle">
            {byStudent.map(({ name, count }) => (
              <div
                key={name}
                className="flex items-start justify-between gap-ns-m"
              >
                <dt className="text-grayscale-text-body">{name}</dt>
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

export { RiwayatTutor }
