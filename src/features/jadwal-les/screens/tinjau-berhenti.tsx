import * as React from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { isAfter, startOfDay } from "date-fns"
import { useNavigate, useParams } from "react-router"

import {
  AlertBanner,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  ConfirmDialog,
  DataState,
  DetailScreen,
  Field,
  FieldDescription,
  FieldLabel,
  Textarea,
  toast,
} from "@/components"
import {
  decideStopRequest,
  isStopRequestNotFoundError,
  stopPeriod,
  stopRequestQuery,
} from "@/features/jadwal-les/api"
import { SummaryRow } from "@/features/pendaftaran/components"
import { isAlreadyProcessedError } from "@/features/verifikasi/api"
import { getErrorMessage, queryKeys } from "@/lib/api"
import { formatDateLong, formatDateTime, formatTimeSlot } from "@/lib/format"
import type { StopDecision, StopRequestDetail } from "@/types/jadwal-les"
import { WEEKDAYS } from "@/lib/constants"

const PENGAJUAN = "/pengelola/les/jadwal/pengajuan"
const NOTE_MAX = 500

const TYPE_LABEL = { berhenti: "Berhenti les", cuti: "Cuti sementara" } as const
const STATUS_BADGE = {
  menunggu: { tone: "warning", label: "Menunggu keputusan" },
  disetujui: { tone: "success", label: "Disetujui" },
  ditolak: { tone: "error", label: "Ditolak" },
} as const

function TinjauBerhenti() {
  const { requestId = "" } = useParams()
  const navigate = useNavigate()
  const query = useQuery(stopRequestQuery(requestId))
  const request = query.data

  if (request?.status === "menunggu") return <DecisionForm request={request} />

  return (
    <DetailScreen
      title="Pengajuan Berhenti / Cuti"
      backLabel="Pengajuan Perubahan"
      backTo={PENGAJUAN}
      desktopHeader="page"
      desktopWidth="wide"
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat pengajuan…" />
      ) : query.isError && !isStopRequestNotFoundError(query.error) ? (
        <DataState
          state="error"
          title="Pengajuan gagal dimuat"
          description={getErrorMessage(query.error)}
          action={{ label: "Coba lagi", onClick: () => query.refetch() }}
        />
      ) : !request ? (
        <DataState
          state="empty"
          title="Pengajuan tidak ditemukan"
          description="Pengajuan ini mungkin sudah dihapus atau tautannya keliru."
          action={{
            label: "Kembali ke Jadwal",
            onClick: () => navigate(PENGAJUAN, { replace: true }),
          }}
        />
      ) : (
        <RequestBody request={request} />
      )}
    </DetailScreen>
  )
}

function RequestBody({
  request: r,
  children,
}: {
  request: StopRequestDetail
  children?: React.ReactNode
}) {
  const badge = STATUS_BADGE[r.status]
  return (
    <>
      <div className="flex flex-col items-start gap-ns-s rounded-(--comp-radius-md) bg-grayscale-surface-subtitle px-ns-l py-ns-m leading-normal">
        <p className="text-subtitle font-bold text-grayscale-text-title">
          {r.studentName}
          {r.tutorName && ` × ${r.tutorName}`}
        </p>
        <p className="text-caption text-grayscale-text-caption">
          Diajukan wali · {formatDateTime(r.submittedAt)}
        </p>
        <Badge tone={badge.tone}>{badge.label}</Badge>
      </div>

      <div className="contents lg:flex lg:max-w-180 lg:flex-col lg:gap-ns-2xl">
        <Card size="compact">
          <CardHeader>
            <CardTitle>Pengajuan</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="flex flex-col gap-ns-m">
              <SummaryRow label="Jenis">{TYPE_LABEL[r.type]}</SummaryRow>
              <SummaryRow label="Tanggal">{stopPeriod(r)}</SummaryRow>
              {r.routines.length > 0 && (
                <SummaryRow label="Jadwal">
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
              )}
              <SummaryRow label="Alasan">{r.reason}</SummaryRow>
              {r.decidedAt && (
                <SummaryRow label="Diputuskan">
                  {formatDateTime(r.decidedAt)}
                </SummaryRow>
              )}
              {r.note && <SummaryRow label="Catatan">{r.note}</SummaryRow>}
            </dl>
          </CardContent>
        </Card>
        {children}
      </div>
    </>
  )
}

function DecisionForm({ request }: { request: StopRequestDetail }) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [note, setNote] = React.useState("")
  const stopsLater =
    request.type === "berhenti" &&
    isAfter(startOfDay(request.effectiveFrom), startOfDay(new Date()))

  const decide = useMutation({
    mutationFn: (decision: StopDecision["decision"]) =>
      decideStopRequest(request.id, { decision, note }),
    networkMode: "always",
    onSuccess: (updated) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.jadwalLes.all })
      void queryClient.invalidateQueries({ queryKey: queryKeys.notifikasi.all })
      toast.success(
        updated.status === "disetujui"
          ? "Pengajuan disetujui"
          : "Pengajuan ditolak",
        {
          description:
            updated.status === "disetujui"
              ? "Sesi terkait dibatalkan. Wali dan tutor sudah diberi tahu."
              : "Wali sudah diberi tahu bahwa les tetap berjalan.",
        }
      )
      navigate(PENGAJUAN, { replace: true })
    },
    onError: (error) => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.jadwalLes.stopRequestAll,
      })
      if (isAlreadyProcessedError(error)) {
        toast.error("Pengajuan sudah diputuskan", {
          description: "Status terbaru ditampilkan.",
        })
        return
      }
      toast.error("Keputusan gagal disimpan", {
        description: getErrorMessage(error),
      })
    },
  })

  const impact =
    request.type === "cuti"
      ? `Sesi ${request.studentName} pada ${stopPeriod(request)} dibatalkan, lalu les berjalan lagi.`
      : stopsLater
        ? `Les ${request.studentName} tetap berjalan sampai tanggal berlaku. Mulai ${formatDateLong(request.effectiveFrom)}, sesi dibatalkan dan les selesai.`
        : `Les ${request.studentName} selesai dan sesi mulai ${formatDateLong(request.effectiveFrom)} dibatalkan.`

  return (
    <DetailScreen
      title="Pengajuan Berhenti / Cuti"
      backLabel="Pengajuan Perubahan"
      backTo={PENGAJUAN}
      desktopHeader="page"
      desktopActions="header"
      desktopWidth="wide"
      surface="default"
      className="gap-ns-2xl"
      footer={
        <>
          <Button
            variant="secondary"
            disabled={decide.isPending}
            onClick={() => decide.mutate("tolak")}
          >
            Tolak
          </Button>
          <ConfirmDialog
            tone={request.type === "berhenti" ? "destructive" : "warning"}
            title={
              request.type === "berhenti"
                ? "Setujui berhenti les?"
                : "Setujui cuti les?"
            }
            description={impact}
            confirmLabel="Setujui"
            onConfirm={() =>
              decide.mutateAsync("setujui").then(
                () => undefined,
                () => undefined
              )
            }
            trigger={
              <Button disabled={decide.isPending}>
                {decide.isPending ? "Menyimpan…" : "Setujui"}
              </Button>
            }
          />
        </>
      }
    >
      <RequestBody request={request}>
        <AlertBanner
          status="info"
          title="Bila disetujui"
          description={impact}
        />
        <Field>
          <FieldLabel htmlFor="note">Catatan untuk wali</FieldLabel>
          <Textarea
            id="note"
            value={note}
            maxLength={NOTE_MAX}
            placeholder="Contoh: Semoga sukses ujiannya, kabari bila ingin lanjut."
            onChange={(e) => setNote(e.target.value)}
          />
          <FieldDescription counter={`${note.length}/${NOTE_MAX}`}>
            Opsional. Dikirim bersama notifikasi keputusan.
          </FieldDescription>
        </Field>
      </RequestBody>
    </DetailScreen>
  )
}

export { TinjauBerhenti }
