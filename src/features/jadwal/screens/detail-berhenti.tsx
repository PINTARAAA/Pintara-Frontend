import { useQuery } from "@tanstack/react-query"
import { useNavigate, useParams } from "react-router"

import {
  AlertBanner,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  DataState,
  DetailScreen,
  Timeline,
  TimelineItem,
} from "@/components"
import { isNotFoundError, stopRequestQuery } from "@/features/jadwal/api"
import { formatStopPeriod, STOP_TYPE_LABEL } from "@/features/jadwal/lib"
import { SummaryRow } from "@/features/pendaftaran/components"
import { getErrorMessage } from "@/lib/api"
import { formatTimeSlot, WEEKDAYS } from "@/lib/data/jadwal"
import { formatDate, formatDateLong, formatDateTime } from "@/lib/format"
import type { WaliStopRequest } from "@/types/jadwal"

/*
 * W4 · Detail pengajuan berhenti/cuti (lanjutan temuan #49) ·
 * `/wali/jadwal/berhenti/:requestId`. Figma: "Jadwal Les / Pengajuan cuti -
 * Menunggu · Disetujui · Ditolak" (+ Desktop), Changelog grup 16.
 *
 * Header (jenis · mapel, waktu diajukan) → [banner keputusan + catatan
 * Pengelola] → Ringkasan (Jenis · Tanggal · Jadwal) → Alasan → Progres
 * (Dikirim · Ditinjau Pengelola LBB · Keputusan).
 *
 * Desktop: Page header (judul "Pengajuan Cuti/Berhenti", keterangan mapel ·
 * status · tanggal), banner selebar konten, Progres di kiri dan Ringkasan +
 * Alasan 380px di kanan (jarak 32 / 16).
 */
const BACK = "/wali/jadwal"

const STATUS_SHORT = {
  menunggu: "menunggu keputusan",
  disetujui: "disetujui",
  ditolak: "ditolak",
} as const

const subjectsOf = (r: WaliStopRequest) =>
  [...new Set(r.routines.map((x) => x.subject))].join(", ")

const pageTitle = (r?: WaliStopRequest) =>
  r?.type === "berhenti" ? "Pengajuan Berhenti" : "Pengajuan Cuti"

function DetailBerhenti() {
  const { requestId = "" } = useParams()
  const navigate = useNavigate()
  const query = useQuery(stopRequestQuery(requestId))
  const request = query.data

  return (
    <DetailScreen
      title={pageTitle(request)}
      desktopHeader="page"
      backLabel="Jadwal Les"
      backTo={BACK}
      desktopWidth="wide"
      desktopDescription={
        request &&
        `${subjectsOf(request)} · ${STATUS_SHORT[request.status]} · diajukan ${formatDate(request.submittedAt)}`
      }
      className="lg:pt-ns-3xl"
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat pengajuan…" />
      ) : query.isError ? (
        isNotFoundError(query.error) ? (
          <DataState
            state="empty"
            title="Pengajuan tidak ditemukan"
            description="Pengajuan ini mungkin sudah dihapus atau tautannya keliru."
            action={{
              label: "Kembali ke Jadwal",
              onClick: () => navigate(BACK, { replace: true }),
            }}
          />
        ) : (
          <DataState
            state="error"
            title="Pengajuan gagal dimuat"
            description={getErrorMessage(query.error)}
            action={{ label: "Coba lagi", onClick: () => query.refetch() }}
          />
        )
      ) : request ? (
        <RequestBody request={request} />
      ) : null}
    </DetailScreen>
  )
}

function RequestBody({ request: r }: { request: WaliStopRequest }) {
  const impact =
    r.type === "berhenti"
      ? `Les selesai dan sesi mulai ${formatDateLong(r.effectiveFrom)} dibatalkan.`
      : `Sesi ${formatStopPeriod(r)} dibatalkan, lalu les berjalan lagi.`

  return (
    <>
      {/* Header mobile; di desktop judul & keterangan ada di Page header */}
      <div className="gap-ns-s flex flex-col leading-normal lg:hidden">
        <p className="text-body text-grayscale-text-title font-bold">
          {STOP_TYPE_LABEL[r.type]} · {subjectsOf(r)}
        </p>
        <p className="text-caption text-grayscale-text-caption">
          Diajukan {formatDateTime(r.submittedAt)} · {STATUS_SHORT[r.status]}
        </p>
      </div>

      {r.status !== "menunggu" && (
        <AlertBanner
          status={r.status === "disetujui" ? "success" : "error"}
          title={
            r.status === "disetujui"
              ? `${r.type === "cuti" ? "Cuti" : "Berhenti les"} disetujui`
              : `Pengajuan ${r.type === "cuti" ? "cuti" : "berhenti"} ditolak`
          }
          description={
            r.note
              ? `Catatan Pengelola LBB: ${r.note}`
              : r.status === "disetujui"
                ? impact
                : "Les tetap berjalan seperti biasa."
          }
        />
      )}

      <div className="contents lg:grid wide:grid-cols-[minmax(0,1fr)_23.75rem] wide:grid-rows-[auto_1fr] lg:items-start lg:gap-x-ns-3xl lg:gap-y-ns-l">
        <Card size="compact" className="wide:col-start-2 wide:row-start-1">
          <CardHeader>
            <CardTitle>Ringkasan pengajuan</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="gap-ns-m flex flex-col">
              <SummaryRow label="Jenis" labelClassName="w-[104px]">
                {STOP_TYPE_LABEL[r.type]}
              </SummaryRow>
              <SummaryRow label="Tanggal" labelClassName="w-[104px]">
                {formatStopPeriod(r)}
              </SummaryRow>
              <SummaryRow label="Jadwal" labelClassName="w-[104px]">
                <span className="flex flex-col">
                  {r.routines.map((x) => (
                    <span key={x.id}>
                      {x.subject} · {WEEKDAYS[x.weekday]},{" "}
                      <span className="whitespace-nowrap">
                        {formatTimeSlot(x.startTime, x.durationMinutes)}
                      </span>
                    </span>
                  ))}
                </span>
              </SummaryRow>
            </dl>
          </CardContent>
        </Card>

        <Card size="compact" className="wide:col-start-2 wide:row-start-2">
          <CardHeader>
            <CardTitle>Alasan</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-line">{r.reason}</p>
          </CardContent>
        </Card>

        <Card
          size="compact"
          className="wide:col-start-1 wide:row-span-2 wide:row-start-1"
        >
          <CardHeader>
            <CardTitle>Progres pengajuan</CardTitle>
          </CardHeader>
          <CardContent>
            <Timeline aria-label="Progres pengajuan">
              <TimelineItem
                state="done"
                title="Pengajuan dikirim"
                timestamp={formatDateTime(r.submittedAt)}
              />
              <TimelineItem
                state={r.status === "menunggu" ? "current" : "done"}
                title="Ditinjau Pengelola LBB"
              />
              {r.status === "menunggu" ? (
                <TimelineItem
                  state="upcoming"
                  title="Keputusan Pengelola LBB"
                />
              ) : r.status === "disetujui" ? (
                <TimelineItem
                  state="done"
                  title={
                    r.type === "cuti" ? "Cuti disetujui" : "Berhenti disetujui"
                  }
                  description={impact}
                  timestamp={r.decidedAt ? formatDateTime(r.decidedAt) : undefined}
                />
              ) : (
                <TimelineItem
                  state="rejected"
                  title="Pengajuan ditolak"
                  description="Les tetap berjalan seperti biasa."
                  timestamp={r.decidedAt ? formatDateTime(r.decidedAt) : undefined}
                />
              )}
            </Timeline>
          </CardContent>
        </Card>
      </div>
    </>
  )
}

export { DetailBerhenti }
