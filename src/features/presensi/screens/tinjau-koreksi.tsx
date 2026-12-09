import * as React from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { format } from "date-fns"
import { id as localeId } from "date-fns/locale"
import { useNavigate, useParams } from "react-router"

import {
  DetailScreen,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  DataState,
  Field,
  FieldDescription,
  FieldLabel,
  Textarea,
  toast,
} from "@/components"
import { SummaryRow } from "@/features/pendaftaran/components"
import {
  correctionQuery,
  decideCorrection,
  isNotFoundError,
  presensiConflictMessage,
} from "@/features/presensi/api"
import { describeCurrent, formatLongDate } from "@/features/presensi/lib"
import { useGoBack } from "@/hooks"
import { getErrorMessage, queryKeys } from "@/lib/api"
import type { AttendanceCorrection, CorrectionDecision } from "@/types/presensi"

const BACK = "/pengelola/presensi"
const NOTE_MAX = 500
const stamp = (date: Date) => format(date, "d MMM, HH.mm", { locale: localeId })

const STATUS_BADGE = {
  menunggu: { tone: "warning", label: "Menunggu keputusan" },
  disetujui: { tone: "success", label: "Disetujui" },
  ditolak: { tone: "error", label: "Ditolak" },
} as const

function TinjauKoreksi() {
  const { correctionId = "" } = useParams()
  const navigate = useNavigate()
  const query = useQuery(correctionQuery(correctionId))
  const correction = query.data

  return (
    <DetailScreen
      title="Tinjau Koreksi"
      backLabel="Verifikasi Presensi"
      backTo={BACK}
      desktopHeader="page"
      desktopWidth="wide"
      desktopActions="header"
      footer={
        correction?.status === "menunggu" && (
          <DecisionActions correction={correction} />
        )
      }
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat pengajuan koreksi…" />
      ) : query.isError && !isNotFoundError(query.error) ? (
        <DataState
          state="error"
          title="Pengajuan gagal dimuat"
          description="Periksa koneksi Anda, lalu coba lagi."
          action={{ label: "Coba lagi", onClick: () => query.refetch() }}
        />
      ) : !correction ? (
        <DataState
          state="empty"
          title="Pengajuan tidak ditemukan"
          description="Pengajuan koreksi ini mungkin sudah dihapus atau tautannya keliru."
          action={{
            label: "Kembali ke Verifikasi Presensi",
            onClick: () => navigate(BACK, { replace: true }),
          }}
        />
      ) : (
        <CorrectionBody correction={correction} />
      )}
    </DetailScreen>
  )
}

const NoteContext = React.createContext<{
  note: string
  setNote: (note: string) => void
}>({ note: "", setNote: () => undefined })

function CorrectionBody({ correction }: { correction: AttendanceCorrection }) {
  const { note, setNote } = React.useContext(NoteContext)
  const badge = STATUS_BADGE[correction.status]
  const rows = describeCurrent(correction.changes, correction.current)

  return (
    <>
      <div className="flex flex-col items-start gap-ns-s rounded-(--comp-radius-md) bg-grayscale-surface-subtitle px-ns-l py-ns-m leading-normal">
        <p className="text-subtitle font-bold text-grayscale-text-title">
          {correction.subject} · {correction.studentName}
        </p>
        <p className="text-caption text-grayscale-text-caption">
          {correction.start && `${formatLongDate(correction.start)} · `}
          {correction.tutorName}
        </p>
        <Badge tone={badge.tone}>{badge.label}</Badge>
      </div>

      <div className="contents lg:grid lg:items-start lg:gap-x-ns-4xl wide:grid-cols-[minmax(0,1fr)_420px]">
        <Card size="compact">
          <CardHeader>
            <CardTitle>Perubahan yang diajukan</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="flex flex-col gap-ns-m">
              {rows.map(([label, current, next]) => (
                <SummaryRow key={label} label={label}>
                  <span className="flex flex-col gap-ns-2xs">
                    <span className="text-caption text-grayscale-text-caption line-through">
                      {current}
                    </span>
                    <span>{next}</span>
                  </span>
                </SummaryRow>
              ))}
            </dl>
            <p className="mt-ns-m text-caption leading-normal text-grayscale-text-caption">
              Coret = data saat ini; di bawahnya = yang diajukan tutor.
            </p>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-ns-2xl">
          <Card size="compact">
            <CardHeader>
              <CardTitle>Alasan dari tutor</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="flex flex-col gap-ns-m">
                <SummaryRow label="Diajukan">
                  {stamp(correction.submittedAt)}
                </SummaryRow>
                <SummaryRow label="Alasan">{correction.reason}</SummaryRow>
                {correction.decidedAt && (
                  <SummaryRow label="Diputuskan">
                    {stamp(correction.decidedAt)}
                  </SummaryRow>
                )}
                {correction.note && (
                  <SummaryRow label="Catatan">{correction.note}</SummaryRow>
                )}
              </dl>
            </CardContent>
          </Card>

          {correction.status === "menunggu" && (
            <Field>
              <FieldLabel htmlFor="note">Catatan untuk tutor</FieldLabel>
              <Textarea
                id="note"
                value={note}
                maxLength={NOTE_MAX}
                placeholder="Contoh: Jam selesai disesuaikan dengan laporan wali."
                onChange={(e) => setNote(e.target.value)}
              />
              <FieldDescription counter={`${note.length}/${NOTE_MAX}`}>
                Opsional. Bila disetujui, wali memvalidasi ulang presensi ini.
              </FieldDescription>
            </Field>
          )}
        </div>
      </div>
    </>
  )
}

function DecisionActions({ correction }: { correction: AttendanceCorrection }) {
  const { note } = React.useContext(NoteContext)
  const goBack = useGoBack(BACK)
  const queryClient = useQueryClient()

  const decide = useMutation({
    mutationFn: (decision: CorrectionDecision["decision"]) =>
      decideCorrection(correction.id, { decision, note }),
    networkMode: "always",
    onSuccess: (updated) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.presensi.all })
      toast.success(
        updated.status === "disetujui"
          ? "Koreksi disetujui"
          : "Koreksi ditolak",
        {
          description:
            updated.status === "disetujui"
              ? "Presensi diperbarui dan menunggu validasi ulang wali."
              : "Tutor mendapat notifikasi keputusan ini.",
        }
      )
      goBack()
    },
    onError: (error) => {
      const conflict = presensiConflictMessage(error)
      void queryClient.invalidateQueries({
        queryKey: queryKeys.presensi.correctionAll,
      })
      toast.error("Keputusan gagal disimpan", {
        description: conflict ?? getErrorMessage(error),
      })
    },
  })

  return (
    <>
      <Button
        variant="secondary"
        disabled={decide.isPending}
        onClick={() => decide.mutate("tolak")}
      >
        Tolak
      </Button>
      <Button
        disabled={decide.isPending}
        onClick={() => decide.mutate("setujui")}
      >
        {decide.isPending ? "Menyimpan…" : "Setujui Koreksi"}
      </Button>
    </>
  )
}

function TinjauKoreksiScreen() {
  const [note, setNote] = React.useState("")
  return (
    <NoteContext.Provider value={{ note, setNote }}>
      <TinjauKoreksi />
    </NoteContext.Provider>
  )
}

export { TinjauKoreksiScreen as TinjauKoreksi }
