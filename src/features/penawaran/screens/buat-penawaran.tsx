import * as React from "react"
import { useQuery } from "@tanstack/react-query"
import { Navigate, useNavigate, useParams } from "react-router"

import {
  DetailScreen,
  AlertBanner,
  Button,
  DataState,
  Field,
  FieldDescription,
  FieldLabel,
  Textarea,
} from "@/components"
import {
  alreadySentOfferId,
  offerDraftQuery,
  offerErrorCode,
} from "@/features/penawaran/api"
import type { OfferDraft } from "@/types/penawaran"
import { OfferSummaryCard } from "@/features/penawaran/components"
import { useChooseAnotherTutor, useSendOffer } from "@/features/penawaran/hooks"
import { useGoBack } from "@/hooks"
import { getErrorMessage } from "@/lib/api"
import { firstName } from "@/lib/format"
import { isNotFoundError } from "@/features/verifikasi/api"

const LES = "/pengelola/les"
const PENAWARAN = "/pengelola/les/penawaran"
const MESSAGE_MAX = 500

function BuatPenawaran() {
  const { registrationId = "" } = useParams()
  const navigate = useNavigate()
  const query = useQuery(offerDraftQuery(registrationId))

  if (query.data) {
    return <OfferForm draft={query.data} />
  }

  const error = query.error
  const sentOfferId = alreadySentOfferId(error)
  if (sentOfferId) {
    return <Navigate to={`${LES}/penawaran/${sentOfferId}`} replace />
  }

  return (
    <DetailScreen
      title="Buat Penawaran"
      backLabel="Penawaran"
      backTo="/pengelola/les/penawaran"
      desktopHeader="page"
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Menyiapkan penawaran…" />
      ) : isNotFoundError(error) || offerErrorCode(error) === "no_match" ? (
        <DataState
          state="empty"
          title={
            isNotFoundError(error)
              ? "Pendaftaran tidak ditemukan"
              : "Belum ada tutor yang dipilih"
          }
          description="Pilih tutor untuk siswa ini di tab Pencocokan terlebih dahulu."
          action={{
            label: "Kembali ke Les",
            onClick: () => navigate(PENAWARAN, { replace: true }),
          }}
        />
      ) : (
        <DataState
          state="error"
          title="Penawaran gagal disiapkan"
          description={getErrorMessage(error)}
          action={{ label: "Coba lagi", onClick: () => query.refetch() }}
        />
      )}
    </DetailScreen>
  )
}

function OfferForm({ draft }: { draft: OfferDraft }) {
  const goBack = useGoBack()
  const [message, setMessage] = React.useState("")
  const [unavailable, setUnavailable] = React.useState<string | null>(null)

  const send = useSendOffer({
    registrationId: draft.registrationId,
    message,
    onUnavailable: () => setUnavailable(draft.takenSlot ?? draft.schedule),
  })

  const pickAnother = useChooseAnotherTutor(draft.registrationId)

  return (
    <DetailScreen
      title="Buat Penawaran"
      backLabel="Penawaran"
      backTo="/pengelola/les/penawaran"
      desktopHeader="page"
      desktopWidth="wide"
      footer={
        unavailable ? (
          <Button
            onClick={() => pickAnother.mutate()}
            disabled={pickAnother.isPending}
          >
            Pilih Tutor Lain
          </Button>
        ) : (
          <>
            <Button
              variant="secondary"
              className="hidden lg:inline-flex"
              onClick={() => goBack()}
            >
              Batal
            </Button>
            <Button onClick={() => send.mutate()} disabled={send.isPending}>
              {send.isPending ? "Mengirim…" : "Kirim Penawaran"}
            </Button>
          </>
        )
      }
    >
      {unavailable && (
        <AlertBanner
          status="error"
          title={`${draft.tutor.shortName} tidak lagi tersedia`}
          description={`Slot ${unavailable} baru saja terisi siswa lain. Pilih tutor lain dari hasil pencocokan.`}
          action={{
            label: "Kembali ke kandidat",
            onClick: () => pickAnother.mutate(),
          }}
        />
      )}

      <div className="contents lg:grid lg:grid-cols-2 lg:items-start lg:gap-ns-3xl">
        <OfferSummaryCard offer={draft} />

        <div className="contents lg:flex lg:flex-col lg:gap-ns-l">
          <Field>
            <FieldLabel htmlFor="offer-message">Pesan untuk tutor</FieldLabel>
            <Textarea
              id="offer-message"
              maxLength={MESSAGE_MAX}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={`Contoh: ${firstName(draft.student.name)} sedang persiapan ujian, mohon fokus pada latihan soal.`}
              aria-describedby="offer-message-help"
            />
            <FieldDescription
              id="offer-message-help"
              counter={`${message.length}/${MESSAGE_MAX}`}
            >
              Opsional. Ikut terkirim bersama notifikasi penawaran.
            </FieldDescription>
          </Field>

          <p className="text-caption leading-normal text-grayscale-text-caption">
            Setelah tutor menjawab, catat tanggapannya di halaman detail
            penawaran.
          </p>
        </div>
      </div>
    </DetailScreen>
  )
}

export { BuatPenawaran }
