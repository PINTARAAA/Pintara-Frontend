import { useQuery } from "@tanstack/react-query"
import { Link, useNavigate, useParams } from "react-router"

import {
  DetailScreen,
  AlertBanner,
  StatusBadge,
  Button,
  DataState,
} from "@/components"
import { isNotFoundError, sessionQuery } from "@/features/absensi/api"
import type { AttendanceSession } from "@/types/absensi"
import { ReviewCard, SessionSummaryCard } from "@/features/absensi/components"
import { useApproveSession } from "@/features/absensi/hooks"
import { formatSessionTitle } from "@/features/absensi/lib"
import { formatTimeRange } from "@/lib/format"

function DetailSesi() {
  const { sessionId = "" } = useParams()
  const navigate = useNavigate()
  const query = useQuery(sessionQuery(sessionId))
  const session = query.data

  const approve = useApproveSession(sessionId)

  const footer =
    session?.status === "belum_divalidasi" ? (
      <>
        <Button
          variant="secondary"
          nativeButton={false}
          render={<Link to={`/wali/absensi/${session.id}/keberatan`} />}
        >
          Ajukan Keberatan
        </Button>
        <Button onClick={() => approve.mutate()} disabled={approve.isPending}>
          {approve.isPending ? "Menyimpan…" : "Setujui Kehadiran"}
        </Button>
      </>
    ) : session?.status === "sudah_divalidasi" && !session.review ? (
      <Button
        variant="secondary"
        nativeButton={false}
        render={<Link to={`/wali/absensi/${session.id}/ulasan`} />}
      >
        Beri Ulasan
      </Button>
    ) : undefined

  return (
    <DetailScreen
      title="Detail Sesi"
      footer={footer}
      desktopHeader="page"
      backLabel="Validasi Absensi"
      backTo="/wali/absensi"
      desktopWidth="wide"
      desktopActions="header"
      className="lg:pt-ns-3xl"
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat sesi…" />
      ) : query.isError ? (
        isNotFoundError(query.error) ? (
          <DataState
            state="empty"
            title="Sesi tidak ditemukan"
            description="Sesi ini mungkin sudah tidak tersedia."
            action={{
              label: "Kembali ke Absensi",
              onClick: () => navigate("/wali/absensi", { replace: true }),
            }}
          />
        ) : (
          <DataState
            state="error"
            title="Sesi gagal dimuat"
            description="Periksa koneksi Anda, lalu coba lagi."
            action={{ label: "Coba lagi", onClick: () => query.refetch() }}
          />
        )
      ) : session ? (
        <>
          {session.status === "keberatan" && session.objection && (
            <AlertBanner
              status="warning"
              title="Keberatan sedang ditinjau"
              description={`Pengelola LBB akan meninjau keberatan Anda sebelum presensi diverifikasi. Alasan: ${session.objection.reason}`}
            />
          )}
          <div
            className={
              session.review
                ? "contents lg:grid lg:items-start lg:gap-x-ns-3xl lg:gap-y-ns-2xl wide:grid-cols-[minmax(0,1fr)_23.75rem]"
                : "contents"
            }
          >
            <SessionCard session={session} />
            {session.review && <ReviewCard review={session.review} />}
          </div>
        </>
      ) : null}
    </DetailScreen>
  )
}

function SessionCard({ session }: { session: AttendanceSession }) {
  return (
    <SessionSummaryCard
      title={formatSessionTitle(session.subject, session.start)}
      badge={<StatusBadge category="presensi" status={session.status} />}
      facts={[
        { label: "Waktu", value: formatTimeRange(session.start, session.end) },
        { label: "Tutor", value: session.tutor.name, grow: true },
        { label: "Kehadiran tutor", value: session.tutorAttendance },
        { label: "Materi", value: session.topic, grow: true },
      ]}
      session={session}
    />
  )
}

export { DetailSesi }
