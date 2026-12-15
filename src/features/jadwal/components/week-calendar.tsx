import { eachDayOfInterval, format, isToday } from "date-fns"
import { id as localeId } from "date-fns/locale"
import { Link } from "react-router"

import { formatTimeRange } from "@/lib/format"
import { cn } from "@/lib/styles"
import type { TutorSchedule, TutorScheduleSession } from "@/types/jadwal"

const HOUR_HEIGHT = 72
const COLUMNS = "grid-cols-[3.5rem_repeat(7,minmax(0,1fr))]"

const hourOf = (date: Date) => date.getHours() + date.getMinutes() / 60

function WeekCalendar({ data }: { data: TutorSchedule }) {
  const range = data.weeks[data.week]
  const sessions = data.days.flatMap((day) => day.sessions)
  const dates = range
    ? eachDayOfInterval({ start: range.from, end: range.to })
    : data.days.map((day) => day.date)

  const firstHour = Math.max(
    0,
    Math.floor(Math.min(...sessions.map((s) => hourOf(s.start)))) - 1
  )
  const lastHour = Math.min(
    24,
    Math.ceil(Math.max(...sessions.map((s) => hourOf(s.end)))) + 1
  )
  const hours = Array.from(
    { length: lastHour - firstHour },
    (_, index) => firstHour + index
  )

  return (
    <div className="overflow-hidden rounded-(--comp-radius-lg) border border-grayscale-border-default">
      <div
        className={cn("grid border-b border-grayscale-border-default", COLUMNS)}
      >
        <div aria-hidden="true" />
        {dates.map((date) => (
          <DayHeader key={date.getTime()} date={date} />
        ))}
      </div>

      <div className={cn("grid", COLUMNS)}>
        <div aria-hidden="true">
          {hours.map((hour) => (
            <div
              key={hour}
              style={{ height: HOUR_HEIGHT }}
              className="pt-ns-xs pr-ns-s text-right text-caption leading-none text-grayscale-text-caption"
            >
              {String(hour).padStart(2, "0")}.00
            </div>
          ))}
        </div>
        {dates.map((date) => (
          <div
            key={date.getTime()}
            style={{ height: hours.length * HOUR_HEIGHT }}
            className={cn(
              "relative border-l border-grayscale-border-default",
              isToday(date) && "bg-primary-surface-subtitle/40"
            )}
          >
            {hours.map((hour, index) => (
              <div
                key={hour}
                aria-hidden="true"
                style={{ top: index * HOUR_HEIGHT, height: HOUR_HEIGHT }}
                className="absolute inset-x-0 border-t border-grayscale-border-default first:border-t-0"
              />
            ))}
            {sessions
              .filter(
                (session) =>
                  session.start.toDateString() === date.toDateString()
              )
              .map((session) => (
                <SessionBlock
                  key={session.id}
                  session={session}
                  firstHour={firstHour}
                />
              ))}
          </div>
        ))}
      </div>
    </div>
  )
}

function DayHeader({ date }: { date: Date }) {
  const today = isToday(date)
  return (
    <div className="flex flex-col items-center gap-ns-2xs border-l border-grayscale-border-default py-ns-s leading-normal">
      <span className="text-caption font-bold text-primary-text-primary uppercase">
        {format(date, "EEE", { locale: localeId })}
      </span>
      <span
        className={cn(
          "flex size-8 items-center justify-center rounded-full text-h4 font-bold text-grayscale-text-title",
          today && "bg-primary-surface-default text-primary-text-label"
        )}
      >
        {format(date, "d")}
      </span>
    </div>
  )
}

function SessionBlock({
  session,
  firstHour,
}: {
  session: TutorScheduleSession
  firstHour: number
}) {
  const top = (hourOf(session.start) - firstHour) * HOUR_HEIGHT
  const height = (hourOf(session.end) - hourOf(session.start)) * HOUR_HEIGHT
  const time = formatTimeRange(session.start, session.end)

  return (
    <Link
      to={`/tutor/jadwal/${session.id}`}
      aria-label={`${session.subject}, ${session.student.name}, ${time}`}
      style={{ top: top + 2, height: height - 4 }}
      className="absolute inset-x-1 flex flex-col gap-ns-3xs overflow-hidden rounded-(--comp-radius-md) border-l-4 border-primary-border-default bg-primary-surface-subtitle px-ns-s py-ns-xs leading-normal outline-none hover:bg-primary-surface-default focus-visible:ring-2 focus-visible:ring-primary-border-lighter"
    >
      <span className="truncate text-subtitle font-bold text-grayscale-text-title">
        {session.subject}
      </span>
      <span className="truncate text-caption text-grayscale-text-title">
        {session.student.name}
      </span>
      <span className="truncate text-caption text-grayscale-text-subtitle">
        {time}
      </span>
    </Link>
  )
}

export { WeekCalendar }
