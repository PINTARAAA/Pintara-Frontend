import { useQuery } from "@tanstack/react-query"
import { format } from "date-fns"
import { id as localeId } from "date-fns/locale"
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
} from "@/components"
import {
  isNotFoundError,
  routineQuery,
  stopRequestsQuery,
} from "@/features/jadwal/api"
import { formatTimeSlot, WEEKDAYS } from "@/lib/data/jadwal"
import {
  awaitsConfirmationFrom,
  formatChangeTitle,
  formatStopPeriod,
} from "@/features/jadwal/lib"
import { SummaryRow } from "@/features/pendaftaran/components"
import { getErrorMessage } from "@/lib/api"
import { formatDate } from "@/lib/format"

/*
 * W4 · Jadwal Les / Detail · kartu judul (mapel · hari, jam · sejak),
 * kartu "Informasi les" (Tutor · Lokasi · Sesi berikutnya, label 104px),
 * catatan, dan bilah aksi "Ajukan Perubahan Jadwal" (Secondary).
 * Bila sudah ada pengajuan yang diproses, tampil banner info dan tombol
 * mengarah ke pengajuan tersebut (satu pengajuan aktif per jadwal).
 *
 * Desktop (≥ lg, frame "Detail (Desktop)"): Page header — kembali "Jadwal
 * Les", judul "Mapel · setiap Hari" (H3), keterangan jam · sejak, tombol
 * aksi di kanan; kartu judul disembunyikan. Isi selebar 720px, gap 16.
 */
function DetailJadwal() {
  const { routineId = "" } = useParams()
  const navigate = useNavigate()
  const query = useQuery(routineQuery(routineId))
  const routine = query.data
  /* Lanjutan #49: pengajuan berhenti/cuti yang menunggu untuk jadwal ini */
  const stops = useQuery(stopRequestsQuery(routine?.studentId ?? ""))
  const pendingStop = stops.data?.find(
    (r) =>
      r.status === "menunggu" && r.routines.some((x) => x.id === routine?.id),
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
        routine && `${routine.subject} · setiap ${WEEKDAYS[routine.weekday]}`
      }
      desktopDescription={
        routine &&
        `${formatTimeSlot(routine.startTime, routine.durationMinutes)} · berjalan sejak ${formatDate(routine.since)}`
      }
      className="lg:pt-ns-3xl"
      footer={
        routine &&
        (routine.pendingRequest ? (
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
        ))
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
        <div className="contents lg:flex lg:max-w-180 lg:flex-col lg:gap-ns-l">
          <Card size="compact" className="lg:hidden">
            <CardHeader className="gap-ns-2xs">
              <CardTitle>
                {routine.subject} · setiap {WEEKDAYS[routine.weekday]}
              </CardTitle>
              <p className="text-caption leading-normal text-grayscale-text-caption">
                {formatTimeSlot(routine.startTime, routine.durationMinutes)} ·
                berjalan sejak {formatDate(routine.since)}
              </p>
            </CardHeader>
          </Card>

          <Card size="compact">
            <CardHeader>
              <CardTitle>Informasi les</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="flex flex-col gap-ns-m">
                <SummaryRow label="Tutor" labelClassName="w-[104px]">
                  {routine.tutor.name}
                </SummaryRow>
                <SummaryRow label="Lokasi" labelClassName="w-[104px]">
                  {routine.location}
                </SummaryRow>
                <SummaryRow label="Sesi berikutnya" labelClassName="w-[104px]">
                  {format(routine.nextSession, "EEEE, d MMM yyyy", {
                    locale: localeId,
                  })}
                </SummaryRow>
              </dl>
            </CardContent>
          </Card>

          {routine.pendingRequest ? (
            <AlertBanner
              status="info"
              title={
                awaitsConfirmationFrom(routine.pendingRequest, "wali")
                  ? "Tutor mengajukan perubahan, perlu konfirmasi Anda"
                  : "Pengajuan perubahan sedang diproses"
              }
              description={`${formatChangeTitle(routine.pendingRequest)}. Jadwal lama tetap berjalan sampai disetujui.`}
            />
          ) : (
            <p className="text-caption leading-normal text-grayscale-text-caption">
              Perlu ganti hari atau jam? Ajukan perubahan; setelah Pengelola
              LBB meninjau, tutor mengonfirmasinya di aplikasi.
            </p>
          )}

          {/* Temuan #49 · Figma "Detail - Ada pengajuan cuti" */}
          {pendingStop ? (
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
          ) : (
            <div className="gap-ns-2xs flex flex-col items-start">
              <Button
                variant="tertiary"
                nativeButton={false}
                className="-ml-ns-s"
                render={<Link to={`/wali/jadwal/${routine.id}/berhenti`} />}
              >
                Berhenti atau cuti les
              </Button>
              <p className="text-caption leading-normal text-grayscale-text-caption">
                Ajukan bila anak ingin berhenti atau libur les untuk sementara.
              </p>
            </div>
          )}
        </div>
      ) : null}
    </DetailScreen>
  )
}

export { DetailJadwal }
