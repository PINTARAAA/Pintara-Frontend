import { useQuery } from "@tanstack/react-query"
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
} from "@/components"
import { FormGroup, SummaryRow } from "@/features/pendaftaran/components"
import { joinAnd, matchingCandidatesQuery } from "@/features/pencocokan/api"
import { useProposalForm } from "@/features/pencocokan/hooks"
import { getErrorMessage } from "@/lib/api"
import type { PengelolaRegistration } from "@/types/verifikasi"
import { DAYS } from "@/lib/constants"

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

function ProposalForm({
  registration: r,
  back,
}: {
  registration: PengelolaRegistration
  back: string
}) {
  const {
    days,
    startTime,
    note,
    setNote,
    errors,
    toggleDay,
    chooseStartTime,
    send,
    submit,
    goBack,
  } = useProposalForm(r, back)

  const declined =
    r.scheduleProposal?.status === "ditolak" ? r.scheduleProposal : null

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
      <dl className="flex flex-col gap-ns-m rounded-(--comp-radius-md) bg-grayscale-surface-subtitle px-ns-l py-ns-m">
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
        className="flex flex-col gap-ns-2xl"
      >
        <FormGroup
          title={<span className="text-subtitle">Hari usulan *</span>}
          aria-describedby={errors.days ? "days-error" : undefined}
        >
          <div className="grid grid-cols-2 gap-x-ns-l *:min-h-12 lg:flex lg:flex-wrap lg:gap-x-ns-2xl lg:*:min-h-10">
            {DAYS.map((day) => (
              <Checkbox
                key={day}
                label={day}
                checked={days.includes(day)}
                aria-invalid={errors.days ? true : undefined}
                onCheckedChange={(checked) => toggleDay(day, checked)}
              />
            ))}
          </div>
          {errors.days && (
            <FieldError id="days-error">{errors.days}</FieldError>
          )}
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
            onValueChange={chooseStartTime}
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
