import * as React from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { format } from "date-fns"
import { id as localeId } from "date-fns/locale"
import { useNavigate, useParams } from "react-router"

import {
  DetailScreen,
  AlertBanner,
  ConfirmDialog,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  DataState,
  toast,
} from "@/components"
import {
  changeReviewQuery,
  formatRange,
  reviewChangeRequest,
  scheduleConflictOf,
  suggestFreeSlot,
} from "@/features/jadwal-les/api"
import type { ChangeReview } from "@/types/jadwal-les"
import type { ChangeRole } from "@/types/jadwal"
import { CHANGE_STATUS_LABEL, counterpartOf } from "@/features/jadwal/lib"
import { SummaryRow } from "@/features/pendaftaran/components"
import {
  isAlreadyProcessedError,
  isNotFoundError,
} from "@/features/verifikasi/api"
import { getErrorMessage, queryKeys } from "@/lib/api"
import { firstName } from "@/lib/format"

const PENGAJUAN = "/pengelola/les/jadwal/pengajuan"
const stamp = (date: Date) => format(date, "d MMM, HH.mm", { locale: localeId })
const dayMonthYear = (date: Date) =>
  format(date, "d MMM yyyy", { locale: localeId })

function TinjauPengajuan() {
  const { requestId = "" } = useParams()
  const navigate = useNavigate()
  const query = useQuery(changeReviewQuery(requestId))

  if (query.data?.request.status === "ditinjau_pengelola") {
    return <ReviewForm review={query.data} />
  }

  return (
    <DetailScreen
      title="Pengajuan Perubahan"
      backLabel="Pengajuan Perubahan"
      backTo={PENGAJUAN}
      desktopHeader="page"
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat pengajuan…" />
      ) : query.isError && !isNotFoundError(query.error) ? (
        <DataState
          state="error"
          title="Pengajuan gagal dimuat"
          description={getErrorMessage(query.error)}
          action={{ label: "Coba lagi", onClick: () => query.refetch() }}
        />
      ) : (
        <DataState
          state="empty"
          title={
            query.isError
              ? "Pengajuan tidak ditemukan"
              : query.data && isAwaitingConfirmation(query.data.request.status)
                ? CHANGE_STATUS_LABEL[query.data.request.status]
                : "Pengajuan sudah diputuskan"
          }
          description={
            query.data
              ? decidedDescription(query.data)
              : "Pengajuan ini mungkin sudah dibatalkan."
          }
          action={{
            label: "Kembali ke Jadwal",
            onClick: () => navigate(PENGAJUAN, { replace: true }),
          }}
        />
      )}
    </DetailScreen>
  )
}

const isAwaitingConfirmation = (status: ChangeReview["request"]["status"]) =>
  status === "konfirmasi_tutor" || status === "konfirmasi_wali"

function partyOf(request: ChangeReview["request"], role: ChangeRole) {
  return role === "wali"
    ? `${request.parentName} (wali)`
    : `${request.tutor.name} (tutor)`
}

function decidedDescription({ request }: ChangeReview) {
  const counterpart = partyOf(request, counterpartOf(request))
  switch (request.status) {
    case "konfirmasi_tutor":
    case "konfirmasi_wali":
      return `Anda sudah menyetujui. Jadwal berubah setelah ${counterpart} mengonfirmasi di aplikasi.`
    case "disetujui":
      return "Pengajuan ini sudah disetujui dan jadwal baru berlaku."
    default:
      return request.decisionNote
        ? `Pengajuan ini ditolak ${counterpart}: “${request.decisionNote}”`
        : "Pengajuan ini sudah ditolak."
  }
}

function ReviewForm({ review }: { review: ChangeReview }) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { request, fromSession, toSession, conflict } = review
  const tutorShort = request.tutor.shortName
  const student = firstName(request.studentName)

  const [confirmReject, setConfirmReject] = React.useState(false)
  const requester = partyOf(request, request.initiatedByRole)
  const counterpartRole = counterpartOf(request)
  const counterpart = partyOf(request, counterpartRole)

  const decide = useMutation({
    mutationFn: (approved: boolean) =>
      reviewChangeRequest(request.id, approved),
    networkMode: "always",
    onSuccess: (_, approved) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.jadwalLes.all })
      void queryClient.invalidateQueries({ queryKey: queryKeys.jadwal.all })
      void queryClient.invalidateQueries({ queryKey: queryKeys.notifikasi.all })
      toast.success(
        approved
          ? `Diteruskan ke ${counterpartRole} untuk konfirmasi`
          : "Pengajuan ditolak",
        {
          description: approved
            ? `${counterpart} mengonfirmasi di aplikasi. Jadwal ${request.subject} ${student} pindah ke ${toSession.day}, ${formatRange(toSession)} setelah ia setuju.`
            : `${requester} sudah diberi tahu bahwa jadwal tetap.`,
        }
      )
      navigate(PENGAJUAN, { replace: true })
    },
    onError: (error) => {
      if (scheduleConflictOf(error)) {
        toast.error("Jadwal baru bentrok", {
          description:
            "Ada jadwal lain yang baru tersimpan. Status terbaru ditampilkan.",
        })
        void queryClient.invalidateQueries({
          queryKey: queryKeys.jadwalLes.all,
        })
        return
      }
      if (isAlreadyProcessedError(error)) {
        toast.error("Pengajuan sudah diputuskan", {
          description: "Status terbaru ditampilkan.",
        })
        void queryClient.invalidateQueries({
          queryKey: queryKeys.jadwalLes.all,
        })
        navigate(PENGAJUAN, { replace: true })
        return
      }
      toast.error("Keputusan gagal disimpan", {
        description: getErrorMessage(error),
      })
    },
  })

  const scope =
    request.scope === "seterusnya"
      ? `Seterusnya, mulai ${dayMonthYear(request.effectiveDate)}`
      : `Sesi ${dayMonthYear(request.effectiveDate)} saja`

  return (
    <DetailScreen
      title="Pengajuan Perubahan"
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
            onClick={() => setConfirmReject(true)}
            disabled={decide.isPending}
          >
            Tolak
          </Button>
          <Button
            onClick={() => decide.mutate(true)}
            disabled={decide.isPending || !!conflict}
          >
            {decide.isPending ? "Menyimpan…" : "Setujui Perubahan"}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-ns-2xs rounded-(--comp-radius-md) bg-grayscale-surface-subtitle px-ns-l py-ns-m leading-normal">
        <p className="text-subtitle font-bold text-grayscale-text-title">
          {request.studentName} × {request.tutor.name}
        </p>
        <p className="text-caption text-grayscale-text-caption">
          Diajukan {requester} · {stamp(request.submittedAt)}
        </p>
      </div>

      <div className="contents lg:grid lg:items-start lg:gap-x-ns-4xl lg:gap-y-ns-l wide:grid-cols-[minmax(0,1fr)_420px]">
        <Card size="compact" className="wide:col-start-1 wide:row-start-1">
          <CardHeader>
            <CardTitle>Perubahan</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-ns-m">
            <dl className="flex flex-col gap-ns-m">
              <SummaryRow label="Dari" labelClassName="w-[104px]">
                {fromSession.day}, {formatRange(fromSession)} ({request.subject}
                )
              </SummaryRow>
              <SummaryRow label="Menjadi" labelClassName="w-[104px]">
                {toSession.day}, {formatRange(toSession)}
              </SummaryRow>
              <SummaryRow label="Berlaku" labelClassName="w-[104px]">
                {scope}
              </SummaryRow>
            </dl>
            <p className="text-subtitle leading-normal text-grayscale-text-body">
              “{request.reason}”
            </p>
          </CardContent>
        </Card>

        {conflict ? (
          <AlertBanner
            className="wide:col-start-1 wide:row-start-2"
            status="error"
            title="Jadwal baru bentrok"
            description={
              conflict.with === "tutor"
                ? `${tutorShort} mengajar ${conflict.other.studentName} setiap ${conflict.other.day} ${formatRange(conflict.other)}. Slot kosong: ${suggestFreeSlot(conflict.other)}. Tolak pengajuan dan tawarkan jam lain ke ${request.initiatedByRole}.`
                : `${student} sudah les ${conflict.other.day} ${formatRange(conflict.other)}. Tolak pengajuan dan tawarkan jam lain ke ${request.initiatedByRole}.`
            }
          />
        ) : (
          <AlertBanner
            className="wide:col-start-1 wide:row-start-2"
            status="success"
            title="Tidak bentrok"
            description={`${toSession.day} ${formatRange(toSession)} kosong untuk ${tutorShort} dan ${student}.`}
          />
        )}

        <AlertBanner
          className="wide:col-start-2 wide:row-span-2 wide:row-start-1"
          status="info"
          title="Langkah berikutnya"
          description={`Bila Anda setuju, ${counterpart} menerima notifikasi untuk mengonfirmasi di aplikasi. Jadwal baru berlaku setelah ia setuju; bila ia menolak, jadwal lama tetap berjalan.`}
        />
      </div>

      <ConfirmDialog
        open={confirmReject}
        onOpenChange={setConfirmReject}
        tone="destructive"
        title="Tolak pengajuan perubahan?"
        description={`Jadwal ${request.subject} ${student} tetap ${fromSession.day}, ${formatRange(fromSession)}. ${requester} akan menerima notifikasi.`}
        confirmLabel="Tolak Pengajuan"
        onConfirm={async () => {
          await decide.mutateAsync(false).catch(() => undefined)
        }}
      />
    </DetailScreen>
  )
}

export { TinjauPengajuan }
