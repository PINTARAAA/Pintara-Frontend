import * as React from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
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
  toast,
} from "@/components"
import {
  alreadySentOfferId,
  chooseAnotherTutor,
  offerDraftQuery,
  offerErrorCode,
  offerQuery,
  sendOffer,
} from "@/features/penawaran/api"
import type { OfferDraft } from "@/types/penawaran"
import { OfferSummaryCard } from "@/features/penawaran/components"
import { useGoBack } from "@/hooks"
import { getErrorMessage, queryKeys } from "@/lib/api"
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
  const navigate = useNavigate()
  const goBack = useGoBack()
  const queryClient = useQueryClient()
  const [message, setMessage] = React.useState("")
  const [unavailable, setUnavailable] = React.useState<string | null>(null)

  const send = useMutation({
    mutationFn: () => sendOffer(draft.registrationId, message),
    networkMode: "always",
    onSuccess: (offer) => {
      queryClient.setQueryData(offerQuery(offer.id).queryKey, offer)
      void queryClient.invalidateQueries({ queryKey: queryKeys.penawaran.all })
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all })
      toast.success("Penawaran terkirim", {
        description: `Notifikasi terkirim ke ${offer.tutor.shortName}.`,
      })
      navigate(`${LES}/penawaran/${offer.id}`, { replace: true })
    },
    onError: (error) => {
      if (offerErrorCode(error) === "tutor_unavailable") {
        setUnavailable(draft.takenSlot ?? draft.schedule)
        return
      }
      toast.error("Penawaran gagal dikirim", {
        description: `${getErrorMessage(error)} Pesan Anda tetap tersimpan.`,
      })
    },
  })

  const pickAnother = useMutation({
    mutationFn: () => chooseAnotherTutor(draft.registrationId),
    networkMode: "always",
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.pencocokan.all })
      void queryClient.invalidateQueries({ queryKey: queryKeys.penawaran.all })
      void queryClient.invalidateQueries({ queryKey: queryKeys.verifikasi.all })
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all })
      navigate(`${LES}/pencocokan/${draft.registrationId}`, { replace: true })
    },
    onError: (error) => {
      const sentOfferId = alreadySentOfferId(error)
      if (sentOfferId) {
        void queryClient.invalidateQueries({
          queryKey: queryKeys.penawaran.all,
        })
        navigate(`${LES}/penawaran/${sentOfferId}`, { replace: true })
        return
      }
      if (offerErrorCode(error) === "no_match") {
        void queryClient.invalidateQueries({
          queryKey: queryKeys.pencocokan.all,
        })
        navigate(`${LES}/pencocokan/${draft.registrationId}`, {
          replace: true,
        })
        return
      }
      toast.error("Gagal kembali ke kandidat", {
        description: getErrorMessage(error),
      })
    },
  })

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
