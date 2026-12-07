import { useQuery } from "@tanstack/react-query"
import { format } from "date-fns"
import { id as localeId } from "date-fns/locale"
import { useNavigate, useParams } from "react-router"

import { DetailScreen, AlertBanner, StatusBadge, DataState } from "@/components"
import { isNotFoundError, sessionQuery } from "@/features/absensi/api"
import type { Attendance, AttendanceSession } from "@/types/absensi"
import { ReviewCard, SessionSummaryCard } from "@/features/absensi/components"
import { formatTimeRange } from "@/lib/format"

/*
 * W7 · Riwayat Les / Wali - Detail sesi (hanya baca)
 *
 * Satu kartu "Ringkasan sesi" (judul + badge, strip Waktu · Tutor ·
 * Kehadiran · Materi, Catatan tutor + thumbnail lampiran) · "Ulasan Anda"
 * bila ada. Sesi yang belum divalidasi menampilkan banner dengan tautan ke
 * layar validasi (W5). Sesi tidak terlaksana: tanpa badge dan catatan,
 * alasan tampil di bawah strip.
 *
 * Desktop (≥ lg, frame "Riwayat Les / Wali - Detail sesi (Desktop)"):
 * halaman putih, Page header (kembali "Riwayat Les", judul "Detail Sesi");
 * kartu ringkasan di kolom utama, "Ulasan Anda" 380px di kanan (jarak 32).
 */
const attendanceText = (who: string, value: Attendance) =>
  `${who} ${value === "Tidak hadir" ? "tidak hadir" : value.toLowerCase()}`

function DetailRiwayat() {
  const { sessionId = "" } = useParams()
  const navigate = useNavigate()
  const query = useQuery(sessionQuery(sessionId))
  const session = query.data

  return (
    <DetailScreen
      title="Detail Sesi"
      desktopHeader="page"
      backLabel="Riwayat Les"
      backTo="/wali/riwayat"
      desktopWidth="wide"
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
              label: "Kembali ke Riwayat Les",
              onClick: () => navigate("/wali/riwayat", { replace: true }),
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
          {!session.cancelReason && session.status === "belum_divalidasi" && (
            <AlertBanner
              status="warning"
              title="Sesi ini belum Anda validasi"
              description="Periksa kehadiran agar sesi dihitung pada rekap honor tutor."
              action={{
                label: "Validasi sekarang",
                onClick: () => navigate(`/wali/absensi/${session.id}`),
              }}
            />
          )}
          <div className="contents lg:grid wide:grid-cols-[minmax(0,1fr)_23.75rem] lg:items-start lg:gap-x-ns-3xl lg:gap-y-ns-2xl">
            <SessionSummary session={session} />
            {session.review && <ReviewCard review={session.review} />}
          </div>
        </>
      ) : null}
    </DetailScreen>
  )
}

function SessionSummary({ session }: { session: AttendanceSession }) {
  const cancelled = Boolean(session.cancelReason)
  return (
    <SessionSummaryCard
      title={`${session.subject} · ${format(session.start, "EEEE, d MMM yyyy", { locale: localeId })}`}
      badge={
        cancelled ? undefined : (
          <StatusBadge category="presensi" status={session.status} />
        )
      }
      facts={[
        { label: "Waktu", value: formatTimeRange(session.start, session.end) },
        { label: "Tutor", value: session.tutor.name, grow: true },
        {
          label: "Kehadiran",
          value: attendanceText("Tutor", session.tutorAttendance),
        },
        { label: "Materi", value: session.topic, grow: true },
      ]}
      session={cancelled ? undefined : session}
      notesTitle="Catatan tutor"
    >
      {cancelled && (
        <p className="leading-normal text-grayscale-text-body">
          Sesi tidak terlaksana · {session.cancelReason}.
        </p>
      )}
    </SessionSummaryCard>
  )
}

export { DetailRiwayat }
