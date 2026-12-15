import * as React from "react"
import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { eachDayOfInterval, isToday } from "date-fns"
import { CalendarIcon, ChevronRightIcon } from "lucide-react"
import { Link, useSearchParams } from "react-router"

import { TabScreen, DataState, FilterBar, Skeleton } from "@/components"
import { WIDE_DESKTOP_QUERY, useMediaQuery } from "@/hooks"
import {
  AgendaDate,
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

const WeekCalendar = React.lazy(() =>
  import("@/features/jadwal/components/week-calendar").then((module) => ({
    default: module.WeekCalendar,
  }))
)

function JadwalTutor() {
  const wide = useMediaQuery(WIDE_DESKTOP_QUERY)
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
            "flex flex-col transition-opacity",
            query.isPlaceholderData && "opacity-60"
          )}
        >
          <DashboardSection
            title="Sesi mengajar"
            headingClassName="text-headline"
            headerAction={weekPill()}
          >
            {data.days.length > 0 ? (
              wide ? (
                <React.Suspense fallback={<Skeleton className="h-96 w-full" />}>
                  <WeekCalendar data={data} />
                </React.Suspense>
              ) : (
                <WeekList data={data} />
              )
            ) : (
              <DataState
                state="empty"
                icon={<CalendarIcon />}
                title="Tidak ada les minggu ini"
                description="Jadwal les akan tampil setelah diatur oleh Pengelola LBB."
              />
            )}
          </DashboardSection>
        </div>
      ) : null}
    </TabScreen>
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
    <ul className="flex flex-col gap-ns-s">
      {dates.flatMap((date) => {
        const day = sessionsByDay.get(date.toDateString())
        if (!day || day.sessions.length === 0) {
          return [<FreeDayRow key={date.getTime()} date={date} />]
        }
        return day.sessions.map((session) => (
          <SessionRow key={session.id} session={session} />
        ))
      })}
    </ul>
  )
}

function SessionRow({
  session,
}: {
  session: TutorScheduleDay["sessions"][number]
}) {
  const today = isToday(session.start)
  return (
    <li>
      <Link
        to={`/tutor/jadwal/${session.id}`}
        className={cn(
          "flex items-center gap-ns-l rounded-(--comp-radius-lg) border px-ns-l py-ns-m outline-none focus-visible:ring-2 focus-visible:ring-primary-border-lighter",
          today
            ? "border-transparent bg-primary-surface-subtitle"
            : "border-grayscale-border-default hover:bg-grayscale-surface-subtitle"
        )}
      >
        <AgendaDate
          date={session.start}
          className={cn(
            "h-14 w-12",
            today
              ? "bg-grayscale-surface-default"
              : "bg-grayscale-surface-subtitle"
          )}
        />
        <div className="flex min-w-0 flex-1 flex-col gap-ns-2xs leading-normal">
          <span className="flex flex-wrap items-center gap-x-ns-s">
            <span className="text-headline font-bold text-grayscale-text-title sm:text-h4">
              {session.subject}
            </span>
            {today && (
              <span className="rounded-full bg-primary-surface-default px-2.5 py-[3px] text-caption leading-normal font-bold text-primary-text-label">
                Hari ini
              </span>
            )}
          </span>
          <span className="text-body font-bold text-grayscale-text-title sm:hidden">
            {formatTimeRange(session.start, session.end)}
          </span>
          <span className="flex min-w-0 items-baseline gap-ns-m text-subtitle">
            <span className="shrink-0 font-bold text-grayscale-text-title">
              {session.student.name}
            </span>
            <span className="truncate text-grayscale-text-subtitle">
              {session.shortAddress}
            </span>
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
    <li className="-my-ns-3xs flex items-center gap-ns-l px-ns-l text-subtitle leading-normal text-grayscale-text-caption">
      <span aria-hidden="true" className="w-12 shrink-0 text-center">
        {date.getDate()}
      </span>
      {formatWeekdayDate(date)}, tidak ada les
    </li>
  )
}

export { JadwalTutor }
