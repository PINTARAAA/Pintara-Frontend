import * as React from "react"
import { eachDayOfInterval, format, isToday } from "date-fns"
import { id as localeId } from "date-fns/locale"
import { Link } from "react-router"

import { formatTimeRange } from "@/lib/format"
import { cn } from "@/lib/styles"
import type { TutorSchedule, TutorScheduleSession } from "@/types/jadwal"

const ACCENTS = [
  "var(--color-primary-border-default)",
  "var(--color-success)",
  "var(--color-info)",
]

function accentFor(subject: string) {
  let hash = 0
  for (const char of subject) hash = (hash * 31 + char.charCodeAt(0)) % 997
  return ACCENTS[hash % ACCENTS.length]
}

function WeekStrip({ data }: { data: TutorSchedule }) {
  const range = data.weeks[data.week]
  const dates = range
    ? eachDayOfInterval({ start: range.from, end: range.to })
    : data.days.map((day) => day.date)

  return (
    <div className="grid grid-cols-7 gap-ns-s">
      {dates.map((date) => {
        const sessions =
          data.days.find(
            (day) => day.date.toDateString() === date.toDateString()
          )?.sessions ?? []
        return (
          <DayColumn key={date.getTime()} date={date} sessions={sessions} />
        )
      })}
    </div>
  )
}

function DayColumn({
  date,
  sessions,
}: {
  date: Date
  sessions: TutorScheduleSession[]
}) {
  const today = isToday(date)
  const label = format(date, "EEEE, d MMMM", { locale: localeId })

  return (
    <section
      aria-label={label}
      className={cn(
        "flex min-w-0 flex-col gap-ns-s rounded-(--comp-radius-lg) p-ns-xs",
        today && "bg-primary-surface-subtitle"
      )}
    >
      <div
        aria-hidden="true"
        className="flex flex-col items-center gap-ns-2xs py-ns-xs leading-normal"
      >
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

      {sessions.length > 0 ? (
        <ul className="flex flex-col gap-ns-s">
          {sessions.map((session) => (
            <li key={session.id}>
              <SessionCard session={session} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="py-ns-m text-center text-caption leading-normal text-grayscale-text-caption">
          Tidak ada les
        </p>
      )}
    </section>
  )
}

function SessionCard({ session }: { session: TutorScheduleSession }) {
  return (
    <Link
      to={`/tutor/jadwal/${session.id}`}
      style={{ "--accent": accentFor(session.subject) } as React.CSSProperties}
      className="group block overflow-hidden rounded-(--comp-radius-md) bg-[color-mix(in_oklab,var(--accent)_10%,var(--color-grayscale-surface-default))] transition-colors outline-none hover:bg-[color-mix(in_oklab,var(--accent)_15%,var(--color-grayscale-surface-default))] focus-visible:ring-2 focus-visible:ring-primary-border-lighter"
    >
      <span className="flex items-center gap-ns-xs bg-[color-mix(in_oklab,var(--accent)_26%,var(--color-grayscale-surface-default))] px-ns-s py-ns-2xs text-caption leading-normal font-bold whitespace-nowrap text-grayscale-text-title transition-colors group-hover:bg-[color-mix(in_oklab,var(--accent)_34%,var(--color-grayscale-surface-default))]">
        <span
          aria-hidden="true"
          className="h-3.5 w-[3px] shrink-0 rounded-full bg-(--accent)"
        />
        {formatTimeRange(session.start, session.end)}
      </span>
      <span className="flex min-w-0 flex-col gap-ns-3xs px-ns-s py-ns-s leading-normal">
        <span className="truncate text-subtitle font-bold text-grayscale-text-title">
          {session.subject}
        </span>
        <span className="truncate text-caption text-grayscale-text-subtitle">
          {session.student.name}
        </span>
        <span className="line-clamp-2 text-caption text-grayscale-text-caption">
          {session.shortAddress}
        </span>
      </span>
    </Link>
  )
}

export { WeekStrip }
