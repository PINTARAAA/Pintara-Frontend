import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Controller, useForm, useWatch } from "react-hook-form"
import { useNavigate, useParams } from "react-router"
import { z } from "zod"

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
  toast,
} from "@/components"
import {
  declineTutorOffer,
  offerErrorCode,
  tutorOfferQuery,
} from "@/features/penawaran/api"
import { ResultOfferCard } from "@/features/penawaran/components"
import { PENAWARAN_TUTOR } from "@/features/penawaran/screens/penawaran-tutor"
import { isNotFoundError } from "@/features/verifikasi/api"
import { useGoBack } from "@/hooks"
import { getErrorMessage } from "@/lib/api"
import { DECLINE_REASONS } from "@/lib/data/penawaran"
import { firstName } from "@/lib/format"
import type { DeclineReason, Offer } from "@/types/penawaran"

/*
 * T8 · Tolak Penawaran (tutor) · Figma "Penawaran / Tutor - Tolak" dan
 * "Penawaran / Tutor - Ditolak".
 *
 * Ringkasan (siswa · kelas, mapel · jadwal) → Alasan menolak (Radio, wajib;
 * pilihan sama dengan form pengelola) → Catatan (opsional; wajib bila
 * "Lainnya") → banner "Jawaban tidak bisa diubah". Bilah aksi: Batal ·
 * Kirim Penolakan (Destructive). Setelah terkirim tampil layar hasil
 * "Penolakan terkirim".
 *
 * Desktop: Page header "← Detail Penawaran", formulir 720px, alasan dua
 * kolom, tombol rata kanan di bawah garis pemisah (sama dengan P4).
 */
const NOTE_MAX = 500
const REASON_VALUES = DECLINE_REASONS.map((r) => r.value) as [
  DeclineReason,
  ...DeclineReason[],
]

const schema = z
  .object({
    reason: z.enum(REASON_VALUES, { error: "Pilih alasan Anda menolak." }),
    note: z
      .string()
      .trim()
      .max(NOTE_MAX, `Catatan maksimal ${NOTE_MAX} karakter.`),
  })
  .refine((v) => v.reason !== "lainnya" || v.note.length > 0, {
    path: ["note"],
    message: "Jelaskan alasannya bila memilih Lainnya.",
  })
type DeclineForm = z.infer<typeof schema>

function TolakPenawaranTutor() {
  const { offerId = "" } = useParams()
  const navigate = useNavigate()
  const query = useQuery(tutorOfferQuery(offerId))
  const [sent, setSent] = React.useState<Offer | null>(null)

  if (sent) {
    return <DeclinedResult offer={sent} />
  }
  if (query.data?.status === "menunggu_konfirmasi") {
    return <DeclineFormScreen offer={query.data} onSent={setSent} />
  }

  return (
    <DetailScreen
      title="Tolak Penawaran"
      backLabel="Detail Penawaran"
      backTo={`${PENAWARAN_TUTOR}/${offerId}`}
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
              : "Penawaran sudah dijawab"
          }
          description="Penolakan hanya bisa dikirim untuk penawaran yang masih menunggu jawaban Anda."
          action={{
            label: "Kembali ke Penawaran",
            onClick: () => navigate(PENAWARAN_TUTOR, { replace: true }),
          }}
        />
      )}
    </DetailScreen>
  )
}

function DeclineFormScreen({
  offer,
  onSent,
}: {
  offer: Offer
  onSent: (offer: Offer) => void
}) {
  const navigate = useNavigate()
  const goBack = useGoBack(`${PENAWARAN_TUTOR}/${offer.id}`)
  const queryClient = useQueryClient()
  const form = useForm<DeclineForm>({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: { note: "" },
  })
  const { errors } = form.formState
  const note = useWatch({ control: form.control, name: "note" }) ?? ""
  const reason = useWatch({ control: form.control, name: "reason" })

  const send = useMutation({
    mutationFn: (values: DeclineForm) => declineTutorOffer(offer.id, values),
    networkMode: "always",
    onSuccess: (updated) => {
      queryClient.setQueryData(tutorOfferQuery(offer.id).queryKey, updated)
      void queryClient.invalidateQueries({
        queryKey: ["penawaran", "tutor", "daftar"],
      })
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] })
      onSent(updated)
    },
    onError: (error) => {
      if (offerErrorCode(error) === "already_answered") {
        toast.error("Penawaran sudah dijawab", {
          description: "Status terbaru ditampilkan.",
        })
        void queryClient.invalidateQueries({ queryKey: ["penawaran", "tutor"] })
        navigate(`${PENAWARAN_TUTOR}/${offer.id}`, { replace: true })
        return
      }
      toast.error("Penolakan gagal dikirim", {
        description: `${getErrorMessage(error)} Isian Anda tetap tersimpan.`,
      })
    },
  })

  return (
    <DetailScreen
      title="Tolak Penawaran"
      backLabel="Detail Penawaran"
      backTo={`${PENAWARAN_TUTOR}/${offer.id}`}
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
            onClick={form.handleSubmit((values) => send.mutate(values))}
            disabled={send.isPending}
          >
            {send.isPending ? "Mengirim…" : "Kirim Penolakan"}
          </Button>
        </>
      }
    >
      <div className="gap-ns-2xs bg-grayscale-surface-subtitle px-ns-l py-ns-m flex flex-col rounded-(--comp-radius-md) leading-normal">
        <p className="text-subtitle text-grayscale-text-title font-bold">
          {offer.student.name} · {offer.student.grade} {offer.student.level}
        </p>
        <p className="text-caption text-grayscale-text-caption">
          {offer.subjects.join(", ")} · {offer.schedule}
        </p>
      </div>

      <form
        noValidate
        aria-label="Formulir penolakan penawaran"
        onSubmit={(e) => e.preventDefault()}
        className="gap-ns-2xl flex flex-col"
      >
        <fieldset
          className="gap-ns-m flex flex-col"
          aria-invalid={errors.reason ? true : undefined}
          aria-describedby={errors.reason ? "reason-error" : undefined}
        >
          <legend className="mb-ns-m text-body text-grayscale-text-title leading-normal font-bold">
            Alasan menolak{" "}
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
                /* Mobile: tiap baris 48px; desktop: dua kolom, baris 32px */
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
            placeholder="Contoh: Senin dan Kamis malam saya sudah ada jadwal les lain."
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
                : "Opsional. Membantu pengelola mencarikan tutor lain."}
            </FieldDescription>
          )}
        </Field>
      </form>

      <AlertBanner
        status="info"
        title="Jawaban tidak bisa diubah"
        description={`Pengelola akan diberi tahu dan mencarikan tutor lain untuk ${firstName(offer.student.name)}.`}
      />
    </DetailScreen>
  )
}

/* "Penawaran / Tutor - Ditolak" */
function DeclinedResult({ offer }: { offer: Offer }) {
  const navigate = useNavigate()
  return (
    <ResultScreen
      pageTitle="Penawaran"
      status="warning"
      title="Penolakan terkirim"
      description={`Terima kasih sudah menjawab. Pengelola akan mencarikan tutor lain untuk ${firstName(offer.student.name)}.`}
      footer={
        <>
          <Button
            size="lg"
            className={RESULT_BUTTON_DESKTOP}
            onClick={() => navigate("/tutor", { replace: true })}
          >
            Kembali ke Beranda
          </Button>
          <Button
            variant="tertiary"
            onClick={() => navigate(PENAWARAN_TUTOR, { replace: true })}
          >
            Kembali ke Penawaran
          </Button>
        </>
      }
    >
      <ResultOfferCard offer={offer} perspective="tutor" />
    </ResultScreen>
  )
}

export { TolakPenawaranTutor }
