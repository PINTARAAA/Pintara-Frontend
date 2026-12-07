import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Link, useNavigate, useParams } from "react-router"

import {
  DetailScreen,
  AlertBanner,
  StatusBadge,
  Button,
  DataState,
  toast,
} from "@/components"
import {
  approveSession,
  isAlreadyProcessedError,
  isNotFoundError,
  sessionQuery,
} from "@/features/absensi/api"
import type { AttendanceSession } from "@/types/absensi"
import { ReviewCard, SessionSummaryCard } from "@/features/absensi/components"
import { formatSessionTitle } from "@/features/absensi/lib"
import { getErrorMessage } from "@/lib/api"
import { formatTimeRange } from "@/lib/format"

/*
 * W5 · Validasi Absensi / Detail sesi
 *
 * Satu kartu "Ringkasan sesi": judul + badge, strip Waktu · Tutor ·
 * Kehadiran tutor · Materi, lalu "Catatan & Dokumentasi" dengan thumbnail
 * lampiran. Ulasan (bila ada) di kartu terpisah.
 * Bilah aksi sesuai status:
 *   belum_divalidasi → Ajukan Keberatan (Secondary) · Setujui Kehadiran
 *   sudah_divalidasi tanpa ulasan → Beri Ulasan (Secondary)
 *   keberatan → tanpa aksi, banner "Keberatan sedang ditinjau"
 *
 * Desktop (≥ lg, frame "Detail sesi (Desktop)"): Page header (kembali
 * "Validasi Absensi", judul "Detail Sesi") dengan tombol aksi di kanan;
 * kartu ringkasan selebar konten, "Ulasan Anda" 380px di kanan bila ada.
 */
function DetailSesi() {
  const { sessionId = "" } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const query = useQuery(sessionQuery(sessionId))
  const session = query.data

  const approve = useMutation({
    mutationFn: () => approveSession(sessionId),
    networkMode: "always",
    onSuccess: (updated) => {
      /* Isi cache langsung agar layar ulasan tidak menampilkan status lama */
      queryClient.setQueryData(sessionQuery(sessionId).queryKey, updated)
      void queryClient.invalidateQueries({ queryKey: ["absensi", "daftar"] })
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] })
      navigate(`/wali/absensi/${sessionId}/ulasan`, { replace: true })
    },
    onError: (error) => {
      if (isAlreadyProcessedError(error)) {
        toast.error("Presensi sudah diproses", {
          description: "Status terbaru ditampilkan.",
        })
        void queryClient.invalidateQueries({ queryKey: ["absensi"] })
        void queryClient.invalidateQueries({ queryKey: ["dashboard"] })
        return
      }
      toast.error("Kehadiran gagal disetujui", {
        description: getErrorMessage(error),
      })
    },
  })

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
                ? "contents lg:grid wide:grid-cols-[minmax(0,1fr)_23.75rem] lg:items-start lg:gap-x-ns-3xl lg:gap-y-ns-2xl"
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
