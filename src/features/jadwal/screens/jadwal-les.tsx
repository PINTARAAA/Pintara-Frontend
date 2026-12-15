import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { isToday, isTomorrow, subDays } from "date-fns"
import { CalendarOffIcon, ClockIcon, RotateCwIcon } from "lucide-react"
import { Link, useSearchParams } from "react-router"

import { Badge, TabScreen, DataState, ListItem } from "@/components"
import {
  AgendaDate,
  DashboardList,
  DashboardSection,
  NotificationButton,
  StudentSwitcher,
  isNoStudentError,
  NoStudentState,
} from "@/features/dashboard/components"

import { waliDashboardQuery } from "@/features/dashboard/api"
import { useUnreadNotifications } from "@/features/notifikasi/hooks"

import {
  isRecentStopRequest,
  stopRequestsQuery,
  waliScheduleQuery,
} from "@/features/jadwal/api"
import { NoScheduleCard, NoSessionThisWeek } from "@/features/jadwal/components"
import {
  ongoingRegistrationsQuery,
  rejectedRegistrationsQuery,
} from "@/features/pendaftaran/api"
import { getErrorMessage } from "@/lib/api"
import {
  changeStatusLabelFor,
  formatChangeTitle,
  formatStopTitle,
  awaitsConfirmationFrom,
  STOP_STATUS_LABEL,
} from "@/features/jadwal/lib"
import {
  firstName,
  formatDateRange,
  formatDayMonth,
  formatTimeRange,
  formatTimeSlot,
} from "@/lib/format"
import { cn } from "@/lib/styles"
import type { Registration } from "@/types/pendaftaran"
import { WEEKDAYS } from "@/lib/constants"

const STOP_STATUS_TONE = {
  menunggu: "info",
  disetujui: "success",
  ditolak: "error",
} as const

function JadwalLes() {
  const unreadNotifications = useUnreadNotifications()
  const [params, setParams] = useSearchParams()
  const studentId = params.get("siswa") ?? undefined
  const query = useQuery({
    ...waliScheduleQuery(studentId),
    placeholderData: keepPreviousData,
  })
  const data = query.data
  const noRoutine = data?.routines.length === 0
  const ongoingQuery = useQuery({
    ...ongoingRegistrationsQuery(),
    enabled: noRoutine,
  })
  const rejectedQuery = useQuery({
    ...rejectedRegistrationsQuery(),
    enabled: noRoutine,
  })
  const stops = useQuery(stopRequestsQuery(data?.activeStudentId ?? ""))
  const weekEmpty =
    data != null && data.routines.length > 0 && data.week.sessions.length === 0
  const nextQuery = useQuery({
    ...waliDashboardQuery(data?.activeStudentId),
    enabled: weekEmpty,
  })
  const nextSession = nextQuery.isPending
    ? undefined
    : (nextQuery.data?.nextSession ?? null)
  const recentStops = (stops.data ?? []).filter((r) => isRecentStopRequest(r))
  const activeStudent = data?.students.find(
    (student) => student.id === data.activeStudentId
  )
  const studentName = activeStudent?.name.trim().toLowerCase()
  const ownedBy = (registration: Registration) =>
    registration.studentName.trim().toLowerCase() === studentName
  const studentRegistration =
    (studentName &&
      (ongoingQuery.data?.find(ownedBy) ??
        rejectedQuery.data?.find(ownedBy))) ||
    null

  return (
    <TabScreen
      title="Jadwal Les"
      action={
        <NotificationButton
          to="/wali/notifikasi"
          unread={unreadNotifications}
        />
      }
      desktopHeader="page"
      desktopHeaderActions={
        data && (
          <StudentSwitcher
            students={data.students}
            value={data.activeStudentId}
            onValueChange={(id) => setParams({ siswa: id }, { replace: true })}
            align="end"
          />
        )
      }
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat jadwal…" />
      ) : isNoStudentError(query.error, studentId) ? (
        <NoStudentState description="Jadwal les akan tampil di sini setelah anak Anda terdaftar dan jadwalnya diatur Pengelola LBB." />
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
            "flex flex-col gap-ns-2xl transition-opacity",
            query.isPlaceholderData && "opacity-60"
          )}
        >
          <div className="lg:hidden">
            <StudentSwitcher
              students={data.students}
              value={data.activeStudentId}
              onValueChange={(id) =>
                setParams({ siswa: id }, { replace: true })
              }
            />
          </div>

          {noRoutine ? (
            <NoScheduleCard
              studentName={
                activeStudent ? firstName(activeStudent.name) : "anak Anda"
              }
              registration={studentRegistration}
            />
          ) : (
            <div className="flex flex-col gap-ns-2xl lg:grid lg:items-start lg:gap-ns-4xl wide:grid-cols-[minmax(0,1fr)_25rem]">
              <div className="flex flex-col gap-ns-2xl lg:gap-ns-3xl">
                {data.pendingRequests.length + recentStops.length > 0 && (
                  <DashboardSection
                    title="Pengajuan"
                    headingClassName="text-headline"
                    descriptionClassName="text-subtitle"
                    description="Menunggu keputusan atau konfirmasi"
                  >
                    <DashboardList>
                      {data.pendingRequests.map((request) => (
                        <ListItem
                          key={request.id}
                          icon={<RotateCwIcon />}
                          title={formatChangeTitle(request)}
                          description={`Diajukan ${request.initiatedByRole === "tutor" ? "tutor " : ""}${formatDayMonth(request.submittedAt)}`}
                          badge={
                            <Badge
                              tone={
                                awaitsConfirmationFrom(request, "wali")
                                  ? "warning"
                                  : "info"
                              }
                            >
                              {changeStatusLabelFor(request, "wali")}
                            </Badge>
                          }
                          chevron
                          render={
                            <Link to={`/wali/jadwal/pengajuan/${request.id}`} />
                          }
                        />
                      ))}
                      {recentStops.map((request) => (
                        <ListItem
                          key={request.id}
                          icon={<CalendarOffIcon />}
                          title={formatStopTitle(request)}
                          description={`Diajukan ${formatDayMonth(request.submittedAt)}`}
                          badge={
                            <Badge tone={STOP_STATUS_TONE[request.status]}>
                              {STOP_STATUS_LABEL[request.status]}
                            </Badge>
                          }
                          chevron
                          render={
                            <Link to={`/wali/jadwal/berhenti/${request.id}`} />
                          }
                        />
                      ))}
                    </DashboardList>
                  </DashboardSection>
                )}

                <DashboardSection
                  title="7 hari ke depan"
                  headingClassName="text-headline"
                  descriptionClassName="text-subtitle"
                  description={formatDateRange(
                    data.week.from,
                    subDays(data.week.to, 1)
                  )}
                >
                  {data.week.sessions.length > 0 ? (
                    <DashboardList>
                      {data.week.sessions.map((session) => (
                        <li
                          key={session.id}
                          className="flex items-center gap-ns-xl border-b border-grayscale-border-default px-ns-l py-ns-m last:border-b-0"
                        >
                          <AgendaDate
                            date={session.start}
                            className="h-14 w-14 bg-grayscale-surface-subtitle"
                          />
                          <div className="flex min-w-0 flex-1 flex-col gap-ns-2xs leading-normal">
                            <span className="text-body font-bold text-grayscale-text-title">
                              {session.subject}
                            </span>
                            <span className="text-subtitle text-grayscale-text-subtitle">
                              {formatTimeRange(session.start, session.end)}{" "}
                              bersama {session.tutorName}
                            </span>
                          </div>
                          {(isToday(session.start) ||
                            isTomorrow(session.start)) && (
                            <span className="rounded-full bg-primary-surface-default px-2.5 py-[3px] text-caption leading-normal font-bold text-primary-text-label">
                              {isToday(session.start) ? "Hari ini" : "Besok"}
                            </span>
                          )}
                        </li>
                      ))}
                    </DashboardList>
                  ) : (
                    <NoSessionThisWeek
                      routines={data.routines}
                      weekEnd={data.week.to}
                      nextSession={nextSession}
                    />
                  )}
                </DashboardSection>
              </div>

              <DashboardSection
                title="Jadwal rutin"
                headingClassName="text-headline"
                descriptionClassName="text-subtitle"
                description="Ketuk untuk melihat detail atau mengajukan perubahan"
                className="lg:border-l lg:border-grayscale-border-default lg:pl-ns-4xl"
              >
                <DashboardList>
                  {data.routines.map((routine) => (
                    <ListItem
                      key={routine.id}
                      icon={<ClockIcon />}
                      title={`${routine.subject}, setiap ${WEEKDAYS[routine.weekday]}`}
                      description={`${formatTimeSlot(routine.startTime, routine.durationMinutes)} bersama ${routine.tutor.name}`}
                      chevron
                      render={<Link to={`/wali/jadwal/${routine.id}`} />}
                    />
                  ))}
                </DashboardList>
              </DashboardSection>
            </div>
          )}
        </div>
      ) : null}
    </TabScreen>
  )
}

export { JadwalLes }
