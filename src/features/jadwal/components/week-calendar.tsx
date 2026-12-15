import * as React from "react"
import FullCalendar from "@fullcalendar/react"
import timeGridPlugin from "@fullcalendar/timegrid"
import idLocale from "@fullcalendar/core/locales/id"
import { addDays, format } from "date-fns"
import { id as localeId } from "date-fns/locale"
import { useNavigate } from "react-router"

import { formatTimeRange } from "@/lib/format"
import { cn } from "@/lib/styles"
import type { TutorSchedule } from "@/types/jadwal"

import "@/features/jadwal/components/week-calendar.css"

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

const hourOf = (date: Date) => date.getHours() + date.getMinutes() / 60
const toTime = (hour: number) => `${String(hour).padStart(2, "0")}:00:00`

function WeekCalendar({ data }: { data: TutorSchedule }) {
  const navigate = useNavigate()
  const range = data.weeks[data.week]
  const sessions = data.days.flatMap((day) => day.sessions)
  const firstHour = Math.max(
    0,
    Math.floor(Math.min(...sessions.map((s) => hourOf(s.start)))) - 1
  )
  const lastHour = Math.min(
    24,
    Math.ceil(Math.max(...sessions.map((s) => hourOf(s.end)))) + 1
  )

  return (
    <div className="week-calendar">
      <FullCalendar
        plugins={[timeGridPlugin]}
        initialView="timeGrid"
        visibleRange={{
          start: range.from,
          end: addDays(range.to, 1),
        }}
        locale={idLocale}
        headerToolbar={false}
        allDaySlot={false}
        height="auto"
        nowIndicator
        slotEventOverlap={false}
        eventMinHeight={40}
        slotMinTime={toTime(firstHour)}
        slotMaxTime={toTime(lastHour)}
        slotDuration="01:00:00"
        slotLabelContent={({ date }) => `${format(date, "HH.mm")}`}
        dayHeaderContent={({ date, isToday }) => (
          <span className="flex flex-col items-center gap-ns-2xs py-ns-s leading-normal">
            <span className="text-caption font-bold text-primary-text-primary uppercase">
              {format(date, "EEE", { locale: localeId })}
            </span>
            <span
              className={cn(
                "flex size-8 items-center justify-center rounded-full text-h4 font-bold text-grayscale-text-title",
                isToday && "bg-primary-surface-default text-primary-text-label"
              )}
            >
              {format(date, "d")}
            </span>
          </span>
        )}
        events={sessions.map((session) => ({
          id: session.id,
          title: session.subject,
          start: session.start,
          end: session.end,
          extendedProps: { student: session.student.name },
        }))}
        eventContent={({ event }) => (
          <span
            className="session-card"
            style={
              { "--accent": accentFor(event.title) } as React.CSSProperties
            }
          >
            <span className="session-card-head">
              <span aria-hidden="true" className="session-card-tick" />
              {formatTimeRange(event.start!, event.end!)}
            </span>
            <span className="session-card-body">
              <span className="truncate text-subtitle font-bold text-grayscale-text-title">
                {event.title}
              </span>
              <span className="truncate text-caption text-grayscale-text-subtitle">
                {event.extendedProps.student}
              </span>
            </span>
          </span>
        )}
        eventClick={({ event, jsEvent }) => {
          jsEvent.preventDefault()
          navigate(`/tutor/jadwal/${event.id}`)
        }}
      />
    </div>
  )
}

export { WeekCalendar }
