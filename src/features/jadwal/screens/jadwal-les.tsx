import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { isToday, isTomorrow, subDays } from "date-fns"
import {
  CalendarIcon,
  CalendarOffIcon,
  ClockIcon,
  RotateCwIcon,
} from "lucide-react"
import { Link, useSearchParams } from "react-router"

import { TabScreen, DataState, ListItem } from "@/components"
import {
  DashboardList,
  DashboardSection,
  NotificationButton,
  StudentSwitcher,
  isNoStudentError,
  NoStudentState,
} from "@/features/dashboard/components"

import { waliDashboardQuery } from "@/features/dashboard/api"
import { useUnreadNotifications } from "@/features/notifikasi/api"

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
import { formatTimeSlot, WEEKDAYS } from "@/lib/data/jadwal"
import {
  changeStatusLabelFor,
  formatChangeTitle,
  formatStopTitle,
  STOP_STATUS_LABEL,
} from "@/features/jadwal/lib"
import {
  formatDateRange,
  firstName,
  formatDayMonth,
  formatTimeRange,
  formatWeekdayDate,
} from "@/lib/format"
import { cn } from "@/lib/styles"
import type { Registration } from "@/types/pendaftaran"

/*
 * W4 · Jadwal Les (tab) · Figma "Jadwal Les / Daftar" dan
 * "Jadwal Les / Daftar - Ada pengajuan".
 *
 * Student switcher → [Pengajuan: perubahan + berhenti/cuti] → Minggu ini (sesi 7 hari ke
 * depan, "Hari ini"/"Besok" di kanan) → Jadwal rutin (ketuk → detail).
 * Anak yang dipilih disimpan di ?siswa=… agar tetap sama saat kembali.
 *
 * Desktop (≥ lg, frame "… (Desktop)"): halaman putih, Page header "Jadwal
 * Les" dengan Student switcher di kanan (lonceng ada di sidebar). Kolom
 * utama: [Pengajuan perubahan] + Minggu ini (jarak 32); kolom samping 400px:
 * Jadwal rutin; jarak antar kolom 40.
 *
 * Kosong (Figma "Jadwal Les / Kosong"): anak belum punya jadwal rutin →
 * satu kartu kosong + progres dari status pendaftaran terbaru (hanya bila
 * pendaftaran itu milik anak yang dipilih). "Kosong - Minggu ini": ada
 * jadwal rutin tapi tidak ada sesi minggu ini → kartu ringkas "Les
 * berikutnya".
 */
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
  /*
   * Pendaftaran milik anak aktif: yang masih berjalan lebih dulu, lalu yang
   * ditolak. `/wali/pendaftaran/terbaru` tidak dipakai karena bisa milik anak
   * lain. Respons BE belum membawa `studentId`, jadi dicocokkan lewat nama.
   */
  const ongoingQuery = useQuery({
    ...ongoingRegistrationsQuery(),
    enabled: noRoutine,
  })
  const rejectedQuery = useQuery({
    ...rejectedRegistrationsQuery(),
    enabled: noRoutine,
  })
  /*
   * Lanjutan #49 (Figma "Daftar - Ada pengajuan cuti"): pengajuan
   * berhenti/cuti yang menunggu atau baru diputuskan. Bagian ini pelengkap,
   * jadi bila gagal dimuat cukup tidak ditampilkan.
   */
  const stops = useQuery(stopRequestsQuery(data?.activeStudentId ?? ""))
  /*
   * "Les berikutnya" saat minggu ini kosong. `GET /wali/jadwal` hanya memuat
   * 7 hari, jadi sesi nyata diambil dari `nextSession` Beranda. Perkiraan dari
   * jadwal rutin melewatkan sesi yang dipindah "sekali" ke minggu berikutnya.
   */
  const weekEmpty =
    data != null &&
    data.routines.length > 0 &&
    data.week.sessions.length === 0
  const nextQuery = useQuery({
    ...waliDashboardQuery(data?.activeStudentId),
    enabled: weekEmpty,
  })
  const nextSession = nextQuery.isPending
    ? undefined
    : (nextQuery.data?.nextSession ?? null)
  const recentStops = (stops.data ?? []).filter((r) => isRecentStopRequest(r))
  const activeStudent = data?.students.find(
    (student) => student.id === data.activeStudentId,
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
        /* BUG-18: wali belum punya anak */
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
            query.isPlaceholderData && "opacity-60",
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
            <div className="flex flex-col gap-ns-2xl lg:grid wide:grid-cols-[minmax(0,1fr)_25rem] lg:items-start lg:gap-ns-4xl">
              <div className="flex flex-col gap-ns-2xl lg:gap-ns-3xl">
                {data.pendingRequests.length + recentStops.length > 0 && (
                  <DashboardSection title="Pengajuan">
                    <DashboardList>
                      {data.pendingRequests.map((request) => (
                        <ListItem
                          key={request.id}
                          icon={<RotateCwIcon />}
                          title={formatChangeTitle(request)}
                          description={`${changeStatusLabelFor(request, "wali")} · diajukan ${request.initiatedByRole === "tutor" ? "tutor " : ""}${formatDayMonth(request.submittedAt)}`}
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
                          description={`${STOP_STATUS_LABEL[request.status]} · diajukan ${formatDayMonth(request.submittedAt)}`}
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
                  title="Minggu ini"
                  /* `week.to` eksklusif (00.00 hari ke-8): tampilkan hari terakhirnya */
                  description={formatDateRange(
                    data.week.from,
                    subDays(data.week.to, 1),
                  )}
                >
                  {data.week.sessions.length > 0 ? (
                    <DashboardList>
                      {data.week.sessions.map((session) => (
                        <ListItem
                          key={session.id}
                          icon={<CalendarIcon />}
                          title={`${session.subject} · ${formatWeekdayDate(session.start)}`}
                          description={`${formatTimeRange(session.start, session.end)} · ${session.tutorName}`}
                          trailingText={
                            isToday(session.start)
                              ? "Hari ini"
                              : isTomorrow(session.start)
                                ? "Besok"
                                : undefined
                          }
                        />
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
                description="Ketuk untuk melihat detail atau mengajukan perubahan"
              >
                <DashboardList>
                  {data.routines.map((routine) => (
                    <ListItem
                      key={routine.id}
                      icon={<ClockIcon />}
                      title={`${routine.subject} · setiap ${WEEKDAYS[routine.weekday]}`}
                      description={`${formatTimeSlot(routine.startTime, routine.durationMinutes)} · ${routine.tutor.name}`}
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
