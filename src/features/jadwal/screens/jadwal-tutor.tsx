import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { eachDayOfInterval, isToday } from "date-fns"
import { CalendarIcon, ChevronRightIcon } from "lucide-react"
import { Link, useSearchParams } from "react-router"

import { TabScreen, DataState, FilterBar } from "@/components"
import {
  AgendaDate,
  DashboardList,
  DashboardSection,
  NotificationButton,
} from "@/features/dashboard/components"

import { useTutorUnreadNotifications } from "@/features/notifikasi/hooks"
import { tutorScheduleQuery } from "@/features/jadwal/api"
import { getErrorMessage } from "@/lib/api"
import type { TutorSchedule, TutorScheduleDay } from "@/types/jadwal"
import { formatWeekRange } from "@/features/jadwal/lib"
import { formatTimeRange, formatWeekdayDate } from "@/lib/format"
import { cn } from "@/lib/styles"

function JadwalTutor() {
  const [params, setParams] = useSearchParams()
  const week = Number(params.get("minggu") ?? 0)
  const query = useQuery({
    ...tutorScheduleQuery(week),
    placeholderData: keepPreviousData,
  })
  const data = query.data
  const unread = useTutorUnreadNotifications()

  const weekPill = () =>
    data && (
      <FilterBar
        showClearAll={false}
        sheetTitle="Minggu"
        filters={[
          {
            id: "value",
            label: "Minggu",
            value: String(data.week),
            defaultValue: "0",
            options: data.weeks.map((w, i) => ({
              value: String(i),
              label: formatWeekRange(w.from, w.to),
            })),
          },
        ]}
        onChange={({ value }) =>
          setParams(value === "0" ? {} : { minggu: value as string }, {
            replace: true,
          })
        }
      />
    )

  return (
    <TabScreen
      title="Jadwal"
      action={<NotificationButton to="/tutor/notifikasi" unread={unread} />}
      desktopHeader="page"
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat jadwal…" />
      ) : query.isError ? (
        <DataState
          state="error"
          title="Jadwal gagal dimuat"
          description={getErrorMessage(query.error)}
          action={{ label: "Coba lagi", onClick: () => query.refetch() }}
        />
      ) : data ? (
        <div
          aria-busy={query.isPlaceholderData}
          className={cn(
            "grid grid-cols-[minmax(0,1fr)] gap-ns-2xl transition-opacity lg:items-start wide:grid-cols-[minmax(0,1fr)_17rem] wide:gap-ns-4xl",
            query.isPlaceholderData && "opacity-60"
          )}
        >
          <DashboardSection
            title="Sesi mengajar"
            headingClassName="text-headline"
            headerAction={weekPill()}
          >
            {data.days.length > 0 ? (
              <>
                <p className="text-subtitle leading-normal text-grayscale-text-subtitle wide:hidden">
                  {summaryText(data)}
                </p>
                <WeekList data={data} />
              </>
            ) : (
              <DataState
                state="empty"
                icon={<CalendarIcon />}
                title="Tidak ada les minggu ini"
                description="Jadwal les akan tampil setelah diatur oleh Pengelola LBB."
              />
            )}
          </DashboardSection>

          {data.days.length > 0 && <WeekSummary data={data} />}
        </div>
      ) : null}
    </TabScreen>
  )
}

function weekStats(data: TutorSchedule) {
  const sessions = data.days.flatMap((day) => day.sessions)
  const students = new Set(sessions.map((session) => session.student.name))
  const minutes = sessions.reduce(
    (total, session) =>
      total + (session.end.getTime() - session.start.getTime()) / 60000,
    0
  )
  return {
    sessions: sessions.length,
    students: students.size,
    hours: (minutes / 60).toLocaleString("id-ID", { maximumFractionDigits: 1 }),
  }
}

function summaryText(data: TutorSchedule) {
  const stats = weekStats(data)
  return `${stats.sessions} sesi, ${stats.students} siswa, ${stats.hours} jam mengajar`
}

function WeekSummary({ data }: { data: TutorSchedule }) {
  const stats = weekStats(data)
  const rows = [
    { label: "Sesi", value: stats.sessions },
    { label: "Siswa", value: stats.students },
    { label: "Jam mengajar", value: stats.hours },
  ]
  return (
    <aside className="hidden flex-col gap-ns-s wide:flex wide:border-l wide:border-grayscale-border-default wide:pl-ns-4xl">
      <h2 className="flex min-h-9 items-center text-headline font-bold text-grayscale-text-title">
        Ringkasan minggu
      </h2>
      <dl className="border-t border-grayscale-border-default">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex items-center justify-between gap-ns-s border-b border-grayscale-border-default py-ns-s text-body leading-normal text-grayscale-text-title last:border-b-0"
          >
            <dt>{row.label}</dt>
            <dd className="font-bold">{row.value}</dd>
          </div>
        ))}
      </dl>
    </aside>
  )
}

function WeekList({ data }: { data: TutorSchedule }) {
  const range = data.weeks[data.week]
  const sessionsByDay = new Map(
    data.days.map((day) => [day.date.toDateString(), day])
  )
  const dates = range
    ? eachDayOfInterval({ start: range.from, end: range.to })
    : data.days.map((day) => day.date)

  return (
    <DashboardList>
      {dates.flatMap((date) => {
        const day = sessionsByDay.get(date.toDateString())
        if (!day || day.sessions.length === 0) {
          return [<FreeDayRow key={date.getTime()} date={date} />]
        }
        return day.sessions.map((session) => (
          <SessionRow key={session.id} day={day} session={session} />
        ))
      })}
    </DashboardList>
  )
}

function SessionRow({
  day,
  session,
}: {
  day: TutorScheduleDay
  session: TutorScheduleDay["sessions"][number]
}) {
  const today = isToday(session.start)
  const first = day.sessions[0] === session
  return (
    <li
      className={cn(
        "border-b border-grayscale-border-default last:border-b-0",
        today && "bg-primary-surface-subtitle"
      )}
    >
      <Link
        to={`/tutor/jadwal/${session.id}`}
        className="flex items-center gap-ns-l px-ns-l py-ns-s outline-none hover:bg-grayscale-surface-subtitle focus-visible:ring-2 focus-visible:ring-primary-border-lighter focus-visible:ring-inset"
      >
        {first ? (
          <AgendaDate
            date={session.start}
            className={cn(
              "h-12 w-12",
              today
                ? "bg-grayscale-surface-default"
                : "bg-grayscale-surface-subtitle"
            )}
          />
        ) : (
          <span aria-hidden="true" className="w-12 shrink-0" />
        )}
        <div className="flex min-w-0 flex-1 flex-col gap-ns-2xs leading-normal">
          <span className="flex flex-wrap items-center gap-x-ns-s">
            <span className="text-body font-bold text-grayscale-text-title">
              {session.subject}, {session.student.name}
            </span>
            {today && (
              <span className="rounded-full bg-primary-surface-default px-2.5 py-[3px] text-caption leading-normal font-bold text-primary-text-label">
                Hari ini
              </span>
            )}
          </span>
          <span className="truncate text-subtitle text-grayscale-text-subtitle">
            <span className="sm:hidden">
              {formatTimeRange(session.start, session.end)},{" "}
            </span>
            {session.shortAddress}
          </span>
        </div>
        <span className="shrink-0 text-body font-bold text-grayscale-text-title max-sm:hidden">
          {formatTimeRange(session.start, session.end)}
        </span>
        <ChevronRightIcon
          aria-hidden="true"
          className="size-5 shrink-0 text-grayscale-text-caption"
        />
      </Link>
    </li>
  )
}

function FreeDayRow({ date }: { date: Date }) {
  return (
    <li className="flex items-center gap-ns-l border-b border-grayscale-border-default px-ns-l py-ns-s text-subtitle leading-normal text-grayscale-text-caption last:border-b-0">
      <span aria-hidden="true" className="w-12 shrink-0 text-center">
        {date.getDate()}
      </span>
      {formatWeekdayDate(date)}, tidak ada les
    </li>
  )
}

export { JadwalTutor }
