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
import { FormGroup } from "@/features/pendaftaran/components"
import { joinAnd, matchingCandidatesQuery } from "@/features/pencocokan/api"
import { useProposalForm } from "@/features/pencocokan/hooks"
import { gradeLabel } from "@/features/verifikasi/api"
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
      desktopWidth="wide"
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
      <div className="flex flex-col gap-ns-2xs rounded-(--comp-radius-md) bg-grayscale-surface-subtitle px-ns-l py-ns-m leading-normal">
        <p className="text-caption text-grayscale-text-caption">
          Usulan jadwal untuk
        </p>
        <p className="text-subtitle font-bold text-grayscale-text-title">
          {r.student.name}, {gradeLabel(r.student)}
        </p>
        <p className="text-subtitle text-grayscale-text-subtitle">
          Jadwal diminta {joinAnd(r.needs.days)}, {r.needs.startTime}
        </p>
        {declined && (
          <p className="text-caption text-grayscale-text-caption">
            Usulan sebelumnya ditolak wali: {joinAnd(declined.days)},{" "}
            {declined.startTime}
            {declined.decisionNote && `, “${declined.decisionNote}”`}
          </p>
        )}
      </div>

      <form
        noValidate
        aria-label="Formulir usulan jadwal"
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
        className="flex flex-col gap-ns-2xl lg:grid lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:items-start lg:gap-x-ns-4xl"
      >
        <div className="flex flex-col gap-ns-2xl">
          <FormGroup
            className="lg:border-t-0 lg:pt-0"
            title={<span className="text-subtitle">Hari usulan *</span>}
            aria-describedby={errors.days ? "days-error" : undefined}
          >
            <div className="grid grid-cols-2 gap-x-ns-l *:min-h-12 lg:grid-cols-3 lg:gap-y-ns-xs lg:*:min-h-10">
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
        </div>

        <Field>
          <FieldLabel htmlFor="note">Catatan untuk wali</FieldLabel>
          <Textarea
            id="note"
            className="lg:min-h-48"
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
