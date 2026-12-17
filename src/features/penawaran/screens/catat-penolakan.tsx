import * as React from "react"
import { useQuery } from "@tanstack/react-query"
import { Controller } from "react-hook-form"
import { Link, useNavigate, useParams } from "react-router"

import {
  DetailScreen,
  ResultScreen,
  RESULT_BUTTON_DESKTOP,
  AlertBanner,
  Button,
  DataState,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  RadioGroup,
  RadioGroupItem,
  Textarea,
} from "@/components"
import { offerQuery } from "@/features/penawaran/api"
import { useRecordDeclinedForm } from "@/features/penawaran/hooks"
import { NOTE_MAX } from "@/features/penawaran/schemas"
import type { Offer } from "@/types/penawaran"
import { ResultOfferCard } from "@/features/penawaran/components"
import { getErrorMessage } from "@/lib/api"
import { firstName } from "@/lib/format"
import { isNotFoundError } from "@/features/verifikasi/api"
import { DECLINE_REASONS } from "@/features/penawaran/lib"

const LES = "/pengelola/les"
function CatatPenolakan() {
  const { offerId = "" } = useParams()
  const navigate = useNavigate()
  const query = useQuery(offerQuery(offerId))
  const [saved, setSaved] = React.useState<Offer | null>(null)

  if (saved) {
    return <DeclinedResult offer={saved} />
  }
  if (query.data?.status === "menunggu_konfirmasi") {
    return <DeclineFormScreen offer={query.data} onSaved={setSaved} />
  }

  return (
    <DetailScreen
      title="Catat Penolakan"
      backLabel="Detail Penawaran"
      desktopHeader="page"
      desktopWidth="form"
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat penawaran…" />
      ) : query.isError && !isNotFoundError(query.error) ? (
        <DataState
          state="error"
          title="Penawaran gagal dimuat"
          description={getErrorMessage(query.error)}
          action={{ label: "Coba lagi", onClick: () => query.refetch() }}
        />
      ) : (
        <DataState
          state="empty"
          title={
            query.isError
              ? "Penawaran tidak ditemukan"
              : "Jawaban tutor sudah dicatat"
          }
          description="Penolakan hanya bisa dicatat untuk penawaran yang masih menunggu jawaban tutor."
          action={{
            label: "Kembali ke Penawaran",
            onClick: () =>
              navigate("/pengelola/les/penawaran", { replace: true }),
          }}
        />
      )}
    </DetailScreen>
  )
}

function DeclineFormScreen({
  offer,
  onSaved,
}: {
  offer: Offer
  onSaved: (offer: Offer) => void
}) {
  const { form, note, reason, save, goBack } = useRecordDeclinedForm(
    offer.id,
    onSaved
  )
  const { errors } = form.formState
  const student = firstName(offer.student.name)

  return (
    <DetailScreen
      title="Catat Penolakan"
      backLabel="Detail Penawaran"
      desktopHeader="page"
      desktopWidth="form"
      surface="default"
      className="gap-ns-2xl"
      footer={
        <>
          <Button variant="secondary" onClick={() => goBack()}>
            Batal
          </Button>
          <Button
            variant="destructive"
            onClick={form.handleSubmit((values) => save.mutate(values))}
            disabled={save.isPending}
          >
            {save.isPending ? "Menyimpan…" : "Simpan Penolakan"}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-ns-2xs rounded-(--comp-radius-md) bg-grayscale-surface-subtitle px-ns-l py-ns-m leading-normal">
        <p className="text-subtitle font-bold text-grayscale-text-title">
          {offer.student.name} dan {offer.tutor.name}
        </p>
        <p className="text-caption text-grayscale-text-caption">
          {offer.subjects.join(", ")}, {offer.schedule}
        </p>
      </div>

      <form
        noValidate
        aria-label="Formulir penolakan tutor"
        onSubmit={(e) => e.preventDefault()}
        className="flex flex-col gap-ns-2xl"
      >
        <fieldset
          className="flex flex-col gap-ns-m"
          aria-invalid={errors.reason ? true : undefined}
          aria-describedby={errors.reason ? "reason-error" : undefined}
        >
          <legend className="mb-ns-m text-body leading-normal font-bold text-grayscale-text-title">
            Alasan tutor menolak{" "}
            <span className="text-grayscale-text-negative">*</span>
          </legend>
          <Controller
            control={form.control}
            name="reason"
            render={({ field }) => (
              <RadioGroup
                value={field.value ?? null}
                onValueChange={(v) => field.onChange(v)}
                onBlur={field.onBlur}
                className="gap-0 *:min-h-12 lg:grid-cols-2 lg:gap-x-ns-2xl lg:*:min-h-8"
              >
                {DECLINE_REASONS.map((r) => (
                  <RadioGroupItem
                    key={r.value}
                    value={r.value}
                    label={r.label}
                  />
                ))}
              </RadioGroup>
            )}
          />
          {errors.reason && (
            <FieldError id="reason-error">{errors.reason.message}</FieldError>
          )}
        </fieldset>

        <Field>
          <FieldLabel htmlFor="note" required={reason === "lainnya"}>
            Catatan
          </FieldLabel>
          <Textarea
            id="note"
            maxLength={NOTE_MAX}
            placeholder={`Contoh: ${offer.tutor.shortName} baru menerima jadwal lain di jam yang sama.`}
            aria-invalid={errors.note ? true : undefined}
            aria-describedby={errors.note ? "note-error" : "note-help"}
            {...form.register("note")}
          />
          {errors.note ? (
            <FieldError id="note-error" counter={`${note.length}/${NOTE_MAX}`}>
              {errors.note.message}
            </FieldError>
          ) : (
            <FieldDescription
              id="note-help"
              counter={`${note.length}/${NOTE_MAX}`}
            >
              {reason === "lainnya"
                ? "Wajib diisi untuk alasan Lainnya."
                : "Opsional. Membantu saat memilih tutor berikutnya."}
            </FieldDescription>
          )}
        </Field>
      </form>

      <AlertBanner
        status="info"
        title={`${student} kembali ke daftar pencocokan`}
        description="Anda bisa langsung memilih tutor lain setelah penolakan disimpan."
      />
    </DetailScreen>
  )
}

function DeclinedResult({ offer }: { offer: Offer }) {
  const navigate = useNavigate()
  return (
    <ResultScreen
      pageTitle="Penawaran"
      status="warning"
      title="Penolakan tercatat"
      description={`${firstName(offer.student.name)} kembali ke daftar pencocokan. Pilih tutor lain agar les bisa segera dimulai.`}
      footer={
        <>
          <Button
            size="lg"
            className={RESULT_BUTTON_DESKTOP}
            nativeButton={false}
            render={
              <Link to={`${LES}/pencocokan/${offer.registrationId}`} replace />
            }
          >
            Cari Tutor Lain
          </Button>
          <Button
            variant="tertiary"
            onClick={() =>
              navigate("/pengelola/les/penawaran", { replace: true })
            }
          >
            Kembali ke Penawaran
          </Button>
        </>
      }
    >
      <ResultOfferCard offer={offer} />
    </ResultScreen>
  )
}

export { CatatPenolakan }
