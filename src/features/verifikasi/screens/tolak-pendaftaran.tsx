import { useQuery } from "@tanstack/react-query"
import { Controller } from "react-hook-form"
import { useNavigate, useParams } from "react-router"

import {
  DetailScreen,
  Button,
  ChoiceChips,
  DataState,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  Textarea,
} from "@/components"
import {
  canReject,
  gradeLabel,
  isNotFoundError,
  registrationQuery,
} from "@/features/verifikasi/api"
import { useRejectForm } from "@/features/verifikasi/hooks"
import { getErrorMessage } from "@/lib/api"
import { REJECT_REASONS } from "@/features/verifikasi/lib"
import { MESSAGE_MAX } from "@/features/verifikasi/schemas"
import type { PengelolaRegistration } from "@/types/verifikasi"

function TolakPendaftaran() {
  const { registrationId = "" } = useParams()
  const navigate = useNavigate()
  const query = useQuery(registrationQuery(registrationId))
  const registration = query.data

  if (registration && canReject(registration)) {
    return <RejectFormScreen registration={registration} />
  }

  return (
    <DetailScreen
      title="Tolak Pendaftaran"
      backLabel="Detail Pendaftaran"
      desktopHeader="page"
      desktopWidth="form"
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat pendaftaran…" />
      ) : query.isError && !isNotFoundError(query.error) ? (
        <DataState
          state="error"
          title="Pendaftaran gagal dimuat"
          description={getErrorMessage(query.error)}
          action={{ label: "Coba lagi", onClick: () => query.refetch() }}
        />
      ) : (
        <DataState
          state="empty"
          title={
            query.isError
              ? "Pendaftaran tidak ditemukan"
              : "Pendaftaran sudah diproses"
          }
          description="Hanya pendaftaran yang menunggu verifikasi atau belum punya tutor yang bisa ditolak."
          action={{
            label: "Kembali ke Pendaftaran",
            onClick: () =>
              navigate("/pengelola/pendaftaran", { replace: true }),
          }}
        />
      )}
    </DetailScreen>
  )
}

function RejectFormScreen({
  registration,
}: {
  registration: PengelolaRegistration
}) {
  const { form, message, changeReason, submit, goBack } =
    useRejectForm(registration)
  const { errors } = form.formState

  const counter = `${message.length}/${MESSAGE_MAX}`

  return (
    <DetailScreen
      title="Tolak Pendaftaran"
      backLabel="Detail Pendaftaran"
      desktopHeader="page"
      desktopWidth="wide"
      surface="default"
      className="gap-ns-2xl"
      footer={
        <>
          <Button variant="secondary" onClick={() => goBack()}>
            Batal
          </Button>
          <Button
            variant="destructive"
            onClick={form.handleSubmit((values) => submit.mutate(values))}
            disabled={submit.isPending}
          >
            {submit.isPending ? "Mengirim…" : "Tolak Pendaftaran"}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-ns-2xs rounded-(--comp-radius-md) bg-grayscale-surface-subtitle px-ns-l py-ns-m leading-normal">
        <p className="text-caption text-grayscale-text-caption">
          Pendaftaran yang ditolak
        </p>
        <p className="text-subtitle font-bold text-grayscale-text-title">
          {registration.student.name}, {gradeLabel(registration.student)}
        </p>
        <p className="text-subtitle text-grayscale-text-subtitle">
          {registration.needs.subjects.join(", ")}, wali{" "}
          {registration.parent.name}
        </p>
      </div>

      <form
        noValidate
        aria-label="Formulir penolakan pendaftaran"
        onSubmit={(e) => e.preventDefault()}
        className="flex flex-col gap-ns-2xl"
      >
        <fieldset
          className="flex flex-col gap-ns-m"
          aria-invalid={errors.reason ? true : undefined}
          aria-describedby={errors.reason ? "reason-error" : undefined}
        >
          <legend className="mb-ns-m text-body leading-normal font-bold text-grayscale-text-title">
            Alasan penolakan{" "}
            <span className="text-grayscale-text-negative">*</span>
          </legend>
          <Controller
            control={form.control}
            name="reason"
            render={({ field }) => (
              <ChoiceChips
                aria-label="Alasan penolakan"
                options={REJECT_REASONS}
                value={field.value}
                onValueChange={(v) => {
                  changeReason(v, field.value)
                  field.onChange(v)
                }}
                onBlur={field.onBlur}
              />
            )}
          />
          {errors.reason && (
            <FieldError id="reason-error">{errors.reason.message}</FieldError>
          )}
        </fieldset>

        <Field>
          <FieldLabel htmlFor="message" required>
            Pesan untuk wali
          </FieldLabel>
          <Textarea
            id="message"
            className="lg:min-h-72"
            maxLength={MESSAGE_MAX}
            placeholder={`Jelaskan alasan penolakan kepada ${registration.parent.salutation} ${registration.parent.name}`}
            aria-invalid={errors.message ? true : undefined}
            aria-describedby={errors.message ? "message-error" : "message-help"}
            {...form.register("message")}
          />
          {errors.message ? (
            <FieldError id="message-error" counter={counter}>
              {errors.message.message}
            </FieldError>
          ) : (
            <FieldDescription id="message-help" counter={counter}>
              Dikirim ke wali bersama notifikasi penolakan.
            </FieldDescription>
          )}
        </Field>
      </form>
    </DetailScreen>
  )
}

export { TolakPendaftaran }
