import * as React from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useNavigate, useParams } from "react-router"

import {
  AlertBanner,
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
  FieldError,
  FieldLabel,
  Textarea,
  toast,
} from "@/components"
import {
  changeRequestQuery,
  confirmChangeRequest,
  confirmTutorChangeRequest,
  isChangeConflictError,
  isNotFoundError,
  tutorChangeRequestQuery,
} from "@/features/jadwal/api"
import { getErrorMessage, isApiError } from "@/lib/api"
import {
  ChangeProgressCard,
  ChangeSummaryCard,
} from "@/features/jadwal/components"
import {
  awaitsConfirmationFrom,
  changeStatusLabelFor,
  formatChangeTitle,
} from "@/features/jadwal/lib"
import { formatDate } from "@/lib/format"
import type {
  ChangeConfirmationInput,
  ChangeRequest,
  ChangeRole,
} from "@/types/jadwal"

/*
 * Detail pengajuan perubahan jadwal untuk wali (W4) dan tutor (T5).
 * Belum ada frame khusus di Figma, jadi layar ini menyusun kartu dari frame
 * "Pengajuan terkirim": Ringkasan · Alasan · Progres.
 *
 * Konfirmasi dua arah (BE feat/schedule-confirmation-bruno): setelah
 * Pengelola LBB setuju, pihak lawan pengaju (tutor untuk pengajuan wali,
 * wali untuk pengajuan tutor) menyetujui atau menolak di sini, dengan
 * catatan untuk pengaju (wajib bila menolak). Jadwal baru berlaku saat ia
 * setuju.
 *
 * Desktop (≥ lg): mengikuti pola W3 Status Pendaftaran (desktop) — Page
 * header (kembali, judul, keterangan mapel · status · tanggal), kartu
 * Progres di kolom utama dan Ringkasan + Alasan 380px di kanan.
 */
const NOTE_MAX = 300

type ScreenConfig = {
  viewer: ChangeRole
  backTo: string
  backLabel: string
  /* changeRequestQuery dan tutorChangeRequestQuery berbentuk sama */
  query: typeof changeRequestQuery
  confirm: (id: string, input: ChangeConfirmationInput) => Promise<ChangeRequest>
}

const WALI: ScreenConfig = {
  viewer: "wali",
  backTo: "/wali/jadwal",
  backLabel: "Jadwal Les",
  query: changeRequestQuery,
  confirm: confirmChangeRequest,
}

const TUTOR: ScreenConfig = {
  viewer: "tutor",
  backTo: "/tutor/jadwal",
  backLabel: "Jadwal",
  query: tutorChangeRequestQuery,
  confirm: confirmTutorChangeRequest,
}

function ChangeRequestScreen({ config }: { config: ScreenConfig }) {
  const { requestId = "" } = useParams()
  const navigate = useNavigate()
  const query = useQuery(config.query(requestId))
  const request = query.data
  const needsConfirmation =
    !!request && awaitsConfirmationFrom(request, config.viewer)

  return (
    <DetailScreen
      title="Pengajuan Perubahan"
      desktopHeader="page"
      backLabel={config.backLabel}
      backTo={config.backTo}
      desktopWidth="wide"
      desktopDescription={
        request &&
        `${request.subject} · ${changeStatusLabelFor(request, config.viewer)} · diajukan ${formatDate(request.submittedAt)}`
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
            description="Pengajuan ini mungkin sudah selesai diproses."
            action={{
              label: "Kembali ke Jadwal",
              onClick: () => navigate(config.backTo, { replace: true }),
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
        <>
          {/*
           * Mobile: urutan DOM (konfirmasi · ringkasan · alasan · progres).
           * Desktop: progres di kolom kiri membentang; ringkasan + alasan kanan.
           */}
          {needsConfirmation && (
            <ConfirmationPanel request={request} config={config} />
          )}
          <div className="contents lg:grid wide:grid-cols-[minmax(0,1fr)_23.75rem] wide:grid-rows-[auto_1fr] lg:items-start lg:gap-x-ns-3xl lg:gap-y-ns-l">
            <ChangeSummaryCard
              request={request}
              className="wide:col-start-2 wide:row-start-1"
            />
            <Card size="compact" className="wide:col-start-2 wide:row-start-2">
              <CardHeader>
                <CardTitle>
                  {request.initiatedByRole === config.viewer
                    ? "Alasan perubahan"
                    : `Alasan dari ${request.initiatedByRole}`}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-line">{request.reason}</p>
              </CardContent>
            </Card>
            <ChangeProgressCard
              request={request}
              viewer={config.viewer}
              className="wide:col-start-1 wide:row-span-2 wide:row-start-1"
            />
          </div>
        </>
      ) : null}
    </DetailScreen>
  )
}

/*
 * Kartu konfirmasi: info dampak, catatan untuk pengaju, Tolak · Setujui.
 * Setelah berhasil, data pengajuan diperbarui di tempat (progres menunjukkan
 * hasilnya) dan jadwal/notifikasi dimuat ulang.
 */
function ConfirmationPanel({
  request,
  config,
}: {
  request: ChangeRequest
  config: ScreenConfig
}) {
  const queryClient = useQueryClient()
  const noteRef = React.useRef<HTMLTextAreaElement>(null)
  const [note, setNote] = React.useState("")
  const [noteMissing, setNoteMissing] = React.useState(false)
  const [confirmApprove, setConfirmApprove] = React.useState(false)
  const initiator = request.initiatedByRole
  const queryKey = config.query(request.id).queryKey
  const counter = `${note.length}/${NOTE_MAX}`

  const confirm = useMutation({
    mutationFn: (approved: boolean) =>
      config.confirm(request.id, { approved, note: note.trim() }),
    networkMode: "always",
    onSuccess: (updated, approved) => {
      queryClient.setQueryData(queryKey, updated)
      void queryClient.invalidateQueries({ queryKey: ["jadwal"] })
      void queryClient.invalidateQueries({ queryKey: ["notifikasi"] })
      toast.success(approved ? "Perubahan disetujui" : "Perubahan ditolak", {
        description: approved
          ? `Jadwal baru berlaku: ${formatChangeTitle(updated)}. ${capitalize(initiator)} sudah diberi tahu.`
          : `Jadwal lama tetap berlaku. ${capitalize(initiator)} sudah diberi tahu.`,
      })
    },
    onError: (error) => {
      void queryClient.invalidateQueries({ queryKey })
      if (isChangeConflictError(error)) {
        toast.error("Jadwal baru bentrok", {
          description:
            "Jam itu sudah terisi jadwal lain. Tolak pengajuan ini dan tuliskan jam lain di catatan.",
        })
        return
      }
      if (isApiError(error) && error.serverCode === "already_processed") {
        toast.error("Pengajuan sudah diproses", {
          description: "Status terbaru ditampilkan.",
        })
        return
      }
      toast.error("Konfirmasi gagal disimpan", {
        description: getErrorMessage(error),
      })
    },
  })

  /*
   * BE menerima `note` opsional, tetapi pengaju perlu tahu alasan penolakan
   * (mis. usulan jam lain), jadi FE mewajibkannya saat menolak.
   */
  const reject = () => {
    if (!note.trim()) {
      setNoteMissing(true)
      noteRef.current?.focus()
      return
    }
    confirm.mutate(false)
  }

  return (
    <Card size="compact" className="w-full text-left">
      <CardHeader>
        <CardTitle>Perlu konfirmasi Anda</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-ns-l">
        <AlertBanner
          status="info"
          title={`${capitalize(initiator)} mengajukan ${formatChangeTitle(request)}`}
          description="Pengelola LBB sudah menyetujui. Jadwal baru berlaku setelah Anda setuju; bila ditolak, jadwal lama tetap berjalan."
        />
        <Field>
          <FieldLabel htmlFor="confirm-note">Catatan untuk {initiator}</FieldLabel>
          <Textarea
            ref={noteRef}
            id="confirm-note"
            value={note}
            maxLength={NOTE_MAX}
            placeholder="Contoh: Jam itu saya ada jadwal lain, bagaimana kalau 16.00?"
            aria-invalid={noteMissing ? true : undefined}
            aria-describedby={noteMissing ? "confirm-note-error" : undefined}
            onChange={(e) => {
              setNote(e.target.value)
              if (e.target.value.trim()) setNoteMissing(false)
            }}
          />
          {noteMissing ? (
            <FieldError id="confirm-note-error" counter={counter}>
              Tuliskan alasan penolakan untuk {initiator}.
            </FieldError>
          ) : (
            <FieldDescription counter={counter}>
              Wajib diisi bila menolak. Dikirim bersama notifikasi keputusan
              Anda.
            </FieldDescription>
          )}
        </Field>
        <div className="flex flex-col-reverse gap-ns-m sm:flex-row sm:justify-end">
          <Button
            variant="secondary"
            disabled={confirm.isPending}
            onClick={reject}
          >
            Tolak
          </Button>
          <Button
            disabled={confirm.isPending}
            onClick={() => setConfirmApprove(true)}
          >
            {confirm.isPending ? "Menyimpan…" : "Setujui Perubahan"}
          </Button>
        </div>
        <ConfirmDialog
          open={confirmApprove}
          onOpenChange={setConfirmApprove}
          title="Setujui perubahan jadwal?"
          description={`Jadwal ${request.subject} pindah: ${formatChangeTitle(request)}. Perubahan langsung berlaku.`}
          confirmLabel="Setujui"
          onConfirm={() =>
            confirm.mutateAsync(true).then(
              () => undefined,
              () => undefined
            )
          }
        />
      </CardContent>
    </Card>
  )
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

function DetailPengajuan() {
  return <ChangeRequestScreen config={WALI} />
}

function DetailPengajuanTutor() {
  return <ChangeRequestScreen config={TUTOR} />
}

export { DetailPengajuan, DetailPengajuanTutor }
