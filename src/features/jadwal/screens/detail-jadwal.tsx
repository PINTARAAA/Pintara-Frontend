import { useQuery } from "@tanstack/react-query"
import { format, isPast } from "date-fns"
import { id as localeId } from "date-fns/locale"
import { BookOpenIcon } from "lucide-react"
import { Link, useNavigate, useParams } from "react-router"

import {
  DetailScreen,
  AlertBanner,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  DataState,
  StatusBadge,
} from "@/components"
import { lessonHistoryQuery } from "@/features/absensi/api"
import {
  DashboardList,
  DashboardSection,
  EmptyNote,
  InitialsAvatar,
} from "@/features/dashboard/components"
import { initialsOf } from "@/features/data-master/api"
import { SummaryItem } from "@/features/jadwal/components"
import {
  isNotFoundError,
  routineQuery,
  stopRequestsQuery,
} from "@/features/jadwal/api"
import {
  awaitsConfirmationFrom,
  formatChangeTitle,
  formatStopPeriod,
} from "@/features/jadwal/lib"
import { getErrorMessage } from "@/lib/api"
import {
  formatDate,
  formatShortWeekdayDate,
  formatTimeSlot,
} from "@/lib/format"
import { cn } from "@/lib/styles"
import { WEEKDAYS } from "@/lib/constants"

const RECENT_SESSIONS = 3

function DetailJadwal() {
  const { routineId = "" } = useParams()
  const navigate = useNavigate()
  const query = useQuery(routineQuery(routineId))
  const routine = query.data
  const stops = useQuery(stopRequestsQuery(routine?.studentId ?? ""))
  const history = useQuery({
    ...lessonHistoryQuery(routine?.studentId),
    enabled: !!routine,
  })
  const recentSessions = (history.data?.sessions ?? [])
    .filter(
      (session) => session.subject === routine?.subject && isPast(session.end)
    )
    .sort((a, b) => b.start.getTime() - a.start.getTime())
    .slice(0, RECENT_SESSIONS)
  const pendingStop = stops.data?.find(
    (r) =>
      r.status === "menunggu" && r.routines.some((x) => x.id === routine?.id)
  )

  return (
    <DetailScreen
      title="Detail Jadwal"
      desktopHeader="page"
      backLabel="Jadwal Les"
      backTo="/wali/jadwal"
      desktopWidth="wide"
      desktopActions="header"
      desktopTitle={
        routine && `${routine.subject}, setiap ${WEEKDAYS[routine.weekday]}`
      }
      desktopDescription={
        routine &&
        `${formatTimeSlot(routine.startTime, routine.durationMinutes)}, berjalan sejak ${formatDate(routine.since)}`
      }
      className="lg:pt-ns-3xl"
      footer={
        routine && (
          <div className="flex w-full flex-col gap-ns-s lg:w-auto lg:flex-row">
            {routine.pendingRequest ? (
              <Button
                variant="secondary"
                nativeButton={false}
                render={
                  <Link
                    to={`/wali/jadwal/pengajuan/${routine.pendingRequest.id}`}
                  />
                }
              >
                {awaitsConfirmationFrom(routine.pendingRequest, "wali")
                  ? "Konfirmasi Perubahan"
                  : "Lihat Pengajuan"}
              </Button>
            ) : (
              <Button
                variant="secondary"
                nativeButton={false}
                render={<Link to={`/wali/jadwal/${routine.id}/ubah`} />}
              >
                Ajukan Perubahan Jadwal
              </Button>
            )}
            {!pendingStop && (
              <Button
                variant="secondary"
                nativeButton={false}
                render={<Link to={`/wali/jadwal/${routine.id}/berhenti`} />}
              >
                Berhenti atau Cuti Les
              </Button>
            )}
          </div>
        )
      }
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat jadwal…" />
      ) : query.isError ? (
        isNotFoundError(query.error) ? (
          <DataState
            state="empty"
            title="Jadwal tidak ditemukan"
            description="Jadwal ini mungkin sudah tidak berlaku."
            action={{
              label: "Kembali ke Jadwal",
              onClick: () => navigate("/wali/jadwal", { replace: true }),
            }}
          />
        ) : (
          <DataState
            state="error"
            title="Jadwal gagal dimuat"
            description={getErrorMessage(query.error)}
            action={{ label: "Coba lagi", onClick: () => query.refetch() }}
          />
        )
      ) : routine ? (
        <div
          className={cn(
            "contents lg:flex lg:flex-col lg:gap-ns-l wide:grid wide:items-start wide:gap-x-ns-3xl",
            pendingStop || routine.pendingRequest
              ? "wide:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_20rem]"
              : "wide:grid-cols-2"
          )}
        >
          <Card size="compact" className="lg:hidden">
            <CardHeader className="gap-ns-2xs">
              <CardTitle>
                {routine.subject}, setiap {WEEKDAYS[routine.weekday]}
              </CardTitle>
              <p className="text-caption leading-normal text-grayscale-text-caption">
                {formatTimeSlot(routine.startTime, routine.durationMinutes)},
                berjalan sejak {formatDate(routine.since)}
              </p>
            </CardHeader>
          </Card>

          <DashboardSection
            title="Informasi les"
            headingClassName="flex min-h-9 items-center"
          >
            <Card size="compact">
              <CardContent>
                <dl className="grid grid-cols-1 gap-x-ns-2xl gap-y-ns-m sm:grid-cols-2">
                  <SummaryItem label="Siswa">{routine.studentName}</SummaryItem>
                  <SummaryItem label="Tutor">
                    <span className="flex items-center gap-ns-s">
                      <InitialsAvatar
                        size="sm"
                        initials={initialsOf(routine.tutor.name)}
                        src={routine.tutor.avatarUrl}
                      />
                      {routine.tutor.name}
                    </span>
                  </SummaryItem>
                  <SummaryItem label="Lokasi">{routine.location}</SummaryItem>
                  <SummaryItem label="Sesi berikutnya">
                    {format(routine.nextSession, "EEEE, d MMM yyyy", {
                      locale: localeId,
                    })}
                  </SummaryItem>
                </dl>
                {!routine.pendingRequest && (
                  <p className="mt-ns-m border-t border-grayscale-border-default pt-ns-m text-caption leading-normal text-grayscale-text-caption">
                    Perlu ganti hari atau jam? Ajukan perubahan; setelah
                    Pengelola LBB meninjau, tutor mengonfirmasinya di aplikasi.
                  </p>
                )}
              </CardContent>
            </Card>
          </DashboardSection>

          <DashboardSection
            title="Sesi terbaru"
            headingClassName="flex min-h-9 items-center"
            action={{ label: "Lihat semua", to: "/wali/riwayat" }}
          >
            {recentSessions.length > 0 ? (
              <DashboardList>
                {recentSessions.map((session) => (
                  <li
                    key={session.id}
                    className="border-b border-grayscale-border-default last:border-b-0"
                  >
                    <Link
                      to={`/wali/riwayat/${session.id}`}
                      className="flex flex-col gap-ns-2xs bg-grayscale-surface-default px-ns-l py-ns-m leading-normal outline-none hover:bg-grayscale-surface-subtitle focus-visible:ring-2 focus-visible:ring-primary-border-lighter focus-visible:ring-inset"
                    >
                      <span className="flex items-center justify-between gap-ns-s">
                        <span className="text-subtitle font-bold text-grayscale-text-title">
                          {formatShortWeekdayDate(session.start)}
                        </span>
                        {!session.cancelReason && (
                          <StatusBadge
                            category="presensi"
                            status={session.status}
                          />
                        )}
                      </span>
                      <span className="text-caption text-grayscale-text-caption">
                        {session.cancelReason
                          ? `Tidak terlaksana: ${session.cancelReason}`
                          : session.topic}
                      </span>
                    </Link>
                  </li>
                ))}
              </DashboardList>
            ) : (
              <EmptyNote
                variant="plain"
                icon={<BookOpenIcon />}
                title="Belum ada sesi bulan ini"
                description="Sesi yang sudah berlangsung akan tampil di sini."
              />
            )}
          </DashboardSection>

          {(routine.pendingRequest || pendingStop) && (
            <DashboardSection
              title="Pengajuan"
              headingClassName="flex min-h-9 items-center"
            >
              {routine.pendingRequest && (
                <AlertBanner
                  status="info"
                  title={
                    awaitsConfirmationFrom(routine.pendingRequest, "wali")
                      ? "Tutor mengajukan perubahan, perlu konfirmasi Anda"
                      : "Pengajuan perubahan sedang diproses"
                  }
                  description={`${formatChangeTitle(routine.pendingRequest)}. Jadwal lama tetap berjalan sampai disetujui.`}
                />
              )}

              {pendingStop && (
                <AlertBanner
                  status="info"
                  title={`Pengajuan ${pendingStop.type === "cuti" ? "cuti" : "berhenti"} sedang ditinjau`}
                  description={`${pendingStop.type === "cuti" ? "Cuti" : "Berhenti"} ${formatStopPeriod(pendingStop).replace(/^Mulai/, "mulai")}. Les tetap berjalan sampai Pengelola LBB menyetujui.`}
                  action={{
                    label: "Lihat pengajuan",
                    onClick: () =>
                      navigate(`/wali/jadwal/berhenti/${pendingStop.id}`),
                  }}
                />
              )}
            </DashboardSection>
          )}
        </div>
      ) : null}
    </DetailScreen>
  )
}

export { DetailJadwal }
