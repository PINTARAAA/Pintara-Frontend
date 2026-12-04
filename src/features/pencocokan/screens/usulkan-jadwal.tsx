import * as React from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useNavigate, useParams } from "react-router"

import {
  DetailScreen,
  Button,
  Checkbox,
  DataState,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  Textarea,
  TimePicker,
  toast,
} from "@/components"
import { FormGroup, SummaryRow } from "@/features/pendaftaran/components"
import {
  joinAnd,
  matchingCandidatesQuery,
  proposalConflictMessage,
  proposeSchedule,
} from "@/features/pencocokan/api"
import { useGoBack } from "@/hooks"
import { getErrorMessage, isApiError } from "@/lib/api"
import { DAYS } from "@/lib/data/data-master"
import type { PengelolaRegistration } from "@/types/verifikasi"

/*
 * P3 · Usulkan Jadwal Lain (temuan #45) ·
 * `/pengelola/les/pencocokan/:registrationId/usulan-jadwal`.
 *
 * Dibuka dari Cocokkan Tutor saat tidak ada tutor yang memenuhi semua
 * kriteria. Pengelola memilih hari & jam mulai baru (+ catatan); wali
 * menjawab di Status Pendaftaran. Bila diterima, pendaftaran kembali ke
 * antrean pencocokan dengan jadwal baru.
 */
const NOTE_MAX = 300

function UsulkanJadwal() {
  const { registrationId = "" } = useParams()
  const navigate = useNavigate()
  const query = useQuery(matchingCandidatesQuery(registrationId))
  const registration = query.data?.registration
  const back = `/pengelola/les/pencocokan/${registrationId}`

  if (registration && registration.scheduleProposal?.status !== "menunggu") {
    return <ProposalForm registration={registration} back={back} />
  }

  return (
    <DetailScreen
      title="Usulkan Jadwal Lain"
      backLabel="Cocokkan Tutor"
      backTo={back}
      desktopHeader="page"
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat pendaftaran…" />
      ) : query.isError ? (
        <DataState
          state="error"
          title="Pendaftaran gagal dimuat"
          description={getErrorMessage(query.error)}
          action={{ label: "Coba lagi", onClick: () => query.refetch() }}
        />
      ) : (
        <DataState
          state="empty"
          title="Usulan masih menunggu jawaban wali"
          description="Usulan baru bisa dikirim setelah wali menerima atau menolak usulan sebelumnya."
          action={{
            label: "Kembali ke Cocokkan Tutor",
            onClick: () => navigate(back, { replace: true }),
          }}
        />
      )}
    </DetailScreen>
  )
}

type Errors = Partial<Record<"days" | "startTime", string>>

function ProposalForm({
  registration: r,
  back,
}: {
  registration: PengelolaRegistration
  back: string
}) {
  const goBack = useGoBack(back)
  const queryClient = useQueryClient()
  const [days, setDays] = React.useState<string[]>([])
  const [startTime, setStartTime] = React.useState("")
  const [note, setNote] = React.useState("")
  const [errors, setErrors] = React.useState<Errors>({})

  const send = useMutation({
    mutationFn: () => proposeSchedule(r.id, { days, startTime, note }),
    networkMode: "always",
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["pencocokan"] })
      toast.success("Usulan jadwal terkirim", {
        description: `${r.parent.salutation} ${r.parent.name} mendapat notifikasi untuk menerima atau menolak.`,
      })
      goBack()
    },
    onError: (error) => {
      const conflict = proposalConflictMessage(error)
      if (conflict) {
        void queryClient.invalidateQueries({ queryKey: ["pencocokan", "kandidat", r.id] })
        toast.warning("Usulan tidak bisa dikirim", { description: conflict })
        return
      }
      if (isApiError(error) && error.fieldErrors.days) {
        setErrors({ days: error.fieldErrors.days })
        return
      }
      toast.error("Usulan gagal dikirim", {
        description: `${getErrorMessage(error).replace(/\.?$/, ".")} Isian Anda tetap tersimpan.`,
      })
    },
  })

  const submit = () => {
    const next: Errors = {}
    if (days.length === 0) next.days = "Pilih minimal satu hari."
    if (!startTime) next.startTime = "Pilih jam mulai."
    setErrors(next)
    if (Object.keys(next).length === 0) send.mutate()
  }

  const declined = r.scheduleProposal?.status === "ditolak" ? r.scheduleProposal : null

  return (
    <DetailScreen
      title="Usulkan Jadwal Lain"
      backLabel="Cocokkan Tutor"
      backTo={back}
      desktopHeader="page"
      desktopWidth="form"
      surface="default"
      className="gap-ns-2xl"
      footer={
        <>
          <Button
            variant="secondary"
            className="hidden lg:inline-flex"
            onClick={() => goBack()}
          >
            Batal
          </Button>
          <Button onClick={submit} disabled={send.isPending}>
            {send.isPending ? "Mengirim…" : "Kirim Usulan"}
          </Button>
        </>
      }
    >
      <dl className="gap-ns-m bg-grayscale-surface-subtitle px-ns-l py-ns-m flex flex-col rounded-(--comp-radius-md)">
        <SummaryRow label="Siswa">
          {r.student.name} · {r.student.grade}
        </SummaryRow>
        <SummaryRow label="Jadwal diminta">
          {joinAnd(r.needs.days)}, {r.needs.startTime}
        </SummaryRow>
        {declined && (
          <SummaryRow label="Usulan ditolak">
            {joinAnd(declined.days)}, {declined.startTime}
            {declined.decisionNote && ` · “${declined.decisionNote}”`}
          </SummaryRow>
        )}
      </dl>

      <form
        noValidate
        aria-label="Formulir usulan jadwal"
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
        className="gap-ns-2xl flex flex-col"
      >
        <FormGroup
          title={<span className="text-subtitle">Hari usulan *</span>}
          aria-describedby={errors.days ? "days-error" : undefined}
        >
          <div className="gap-x-ns-l grid grid-cols-2 *:min-h-12 lg:flex lg:flex-wrap lg:gap-x-ns-2xl lg:*:min-h-10">
            {DAYS.map((day) => (
              <Checkbox
                key={day}
                label={day}
                checked={days.includes(day)}
                aria-invalid={errors.days ? true : undefined}
                onCheckedChange={(checked) => {
                  setDays((prev) =>
                    checked
                      ? DAYS.filter((d) => d === day || prev.includes(d))
                      : prev.filter((d) => d !== day)
                  )
                  setErrors((prev) => ({ ...prev, days: undefined }))
                }}
              />
            ))}
          </div>
          {errors.days && <FieldError id="days-error">{errors.days}</FieldError>}
        </FormGroup>

        <Field>
          <FieldLabel htmlFor="startTime" required>
            Jam mulai
          </FieldLabel>
          <TimePicker
            id="startTime"
            start="07.00"
            end="20.00"
            value={startTime || null}
            invalid={!!errors.startTime}
            onValueChange={(v) => {
              setStartTime(v ?? "")
              setErrors((prev) => ({ ...prev, startTime: undefined }))
            }}
          />
          {errors.startTime && <FieldError>{errors.startTime}</FieldError>}
        </Field>

        <Field>
          <FieldLabel htmlFor="note">Catatan untuk wali</FieldLabel>
          <Textarea
            id="note"
            value={note}
            maxLength={NOTE_MAX}
            placeholder="Contoh: Tutor Matematika SMP tersedia Selasa & Kamis sore."
            onChange={(e) => setNote(e.target.value)}
          />
          <FieldDescription counter={`${note.length}/${NOTE_MAX}`}>
            Opsional. Ditampilkan bersama usulan di Status Pendaftaran wali.
          </FieldDescription>
        </Field>
      </form>
    </DetailScreen>
  )
}

export { UsulkanJadwal }
