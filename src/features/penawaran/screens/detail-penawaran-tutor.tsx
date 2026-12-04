import * as React from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { format } from "date-fns"
import { id as localeId } from "date-fns/locale"
import { Link, useNavigate, useParams } from "react-router"

import {
  DetailScreen,
  ResultScreen,
  RESULT_BUTTON_DESKTOP,
  AlertBanner,
  Badge,
  StatusBadge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  DataState,
  Timeline,
  TimelineItem,
  toast,
} from "@/components"
import {
  acceptTutorOffer,
  declineLabel,
  offerErrorCode,
  tutorOfferQuery,
} from "@/features/penawaran/api"
import {
  OfferSummaryCard,
  ResultOfferCard,
} from "@/features/penawaran/components"
import { PENAWARAN_TUTOR } from "@/features/penawaran/screens/penawaran-tutor"
import { isNotFoundError } from "@/features/verifikasi/api"
import { getErrorMessage } from "@/lib/api"
import { firstName } from "@/lib/format"
import type { Offer } from "@/types/penawaran"

/*
 * T8 · Detail Penawaran (tutor) · Figma "Penawaran / Tutor - Detail
 * menunggu", "… - Detail riwayat" dan "… - Diterima".
 *
 * Kartu judul (siswa · kelas, "Dari Pengelola LBB · waktu kirim", badge) →
 * Progres penawaran (Timeline) → Ringkasan (tanpa baris Tutor, honor,
 * [Dijawab oleh]) → [Pesan dari pengelola]. Bilah aksi hanya saat menunggu:
 * Tolak (→ form) · Terima Penawaran (→ layar hasil).
 *
 * Desktop: Page header "← Penawaran" dengan tombol di kanan; kartu judul
 * selebar konten, lalu Ringkasan (+ Pesan) di kiri dan Progres 420px di
 * kanan (sama dengan P4 · Detail).
 */
const stamp = (date: Date) => format(date, "d MMM, HH.mm", { locale: localeId })
const stampLong = (date: Date) =>
  format(date, "d MMM yyyy, HH.mm", { locale: localeId })

function DetailPenawaranTutor() {
  const { offerId = "" } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const query = useQuery(tutorOfferQuery(offerId))
  const offer = query.data
  const [accepted, setAccepted] = React.useState<Offer | null>(null)

  const accept = useMutation({
    mutationFn: () => acceptTutorOffer(offerId),
    networkMode: "always",
    onSuccess: (updated) => {
      queryClient.setQueryData(tutorOfferQuery(offerId).queryKey, updated)
      void queryClient.invalidateQueries({
        queryKey: ["penawaran", "tutor", "daftar"],
      })
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] })
      setAccepted(updated)
    },
    onError: (error) => {
      if (offerErrorCode(error) === "already_answered") {
        toast.error("Penawaran sudah dijawab", {
          description: "Status terbaru ditampilkan.",
        })
        void query.refetch()
        return
      }
      toast.error("Jawaban gagal dikirim", {
        description: getErrorMessage(error),
      })
    },
  })

  if (accepted) {
    return <AcceptedResult offer={accepted} />
  }

  const waiting = offer?.status === "menunggu_konfirmasi"

  return (
    <DetailScreen
      title="Detail Penawaran"
      backLabel="Penawaran"
      backTo={PENAWARAN_TUTOR}
      desktopHeader="page"
      desktopActions="header"
      desktopWidth="wide"
      footer={
        waiting && (
          <>
            <Button
              variant="secondary"
              nativeButton={false}
              render={<Link to={`${PENAWARAN_TUTOR}/${offerId}/tolak`} />}
            >
              Tolak
            </Button>
            <Button onClick={() => accept.mutate()} disabled={accept.isPending}>
              {accept.isPending ? "Mengirim…" : "Terima Penawaran"}
            </Button>
          </>
        )
      }
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat penawaran…" />
      ) : query.isError ? (
        isNotFoundError(query.error) ? (
          <DataState
            state="empty"
            title="Penawaran tidak ditemukan"
            description="Penawaran ini mungkin sudah ditarik pengelola atau tautannya keliru."
            action={{
              label: "Kembali ke Penawaran",
              onClick: () => navigate(PENAWARAN_TUTOR, { replace: true }),
            }}
          />
        ) : (
          <DataState
            state="error"
            title="Penawaran gagal dimuat"
            description={getErrorMessage(query.error)}
            action={{ label: "Coba lagi", onClick: () => query.refetch() }}
          />
        )
      ) : offer ? (
        <>
          <section
            aria-label="Status penawaran"
            className="gap-ns-s border-grayscale-border-default bg-grayscale-surface-default p-ns-l flex flex-col items-start rounded-(--comp-radius-md) border leading-normal"
          >
            <h2 className="text-body text-grayscale-text-title font-bold">
              {offer.student.name} · {offer.student.grade} {offer.student.level}
            </h2>
            <p className="text-caption text-grayscale-text-caption">
              Dari Pengelola LBB · {stampLong(offer.sentAt)}
            </p>
            {waiting ? (
              <Badge tone="warning">Menunggu Jawaban</Badge>
            ) : (
              <StatusBadge category="penawaran_tutor" status={offer.status} />
            )}
          </section>

          {/*
           * Mobile: Progres → Ringkasan → Pesan (ditumpuk).
           * Desktop: Ringkasan + Pesan di kolom kiri, Progres 420px di kanan.
           */}
          <div className="contents lg:grid lg:items-start lg:gap-ns-2xl wide:grid-cols-[minmax(0,1fr)_420px]">
            <Card
              size="compact"
              className="wide:col-start-2 wide:row-span-2 wide:row-start-1"
            >
              <CardHeader>
                <CardTitle>Progres penawaran</CardTitle>
              </CardHeader>
              <CardContent>
                <OfferTimeline offer={offer} />
              </CardContent>
            </Card>

            <OfferSummaryCard
              offer={offer}
              perspective="tutor"
              className="wide:col-start-1 wide:row-start-1"
            />

            {offer.message && (
              <AlertBanner
                status="info"
                title="Pesan dari pengelola"
                description={offer.message}
                className="wide:col-start-1 wide:row-start-2"
              />
            )}
          </div>
        </>
      ) : null}
    </DetailScreen>
  )
}

function OfferTimeline({ offer }: { offer: Offer }) {
  const student = firstName(offer.student.name)
  /* Tanpa answeredBy = dijawab sebelum #41, saat hanya pengelola yang bisa mencatat */
  const byManager = offer.answeredBy !== "tutor"
  const answeredAt = offer.answeredAt && stamp(offer.answeredAt)
  const received = (
    <TimelineItem
      state="done"
      title="Penawaran masuk"
      description="Dikirim oleh Pengelola LBB."
      timestamp={stamp(offer.sentAt)}
    />
  )

  if (offer.status === "diterima") {
    return (
      <Timeline aria-label="Progres penawaran">
        {received}
        <TimelineItem
          state="done"
          title="Anda menerima penawaran"
          description={
            byManager
              ? "Jawaban dicatat oleh pengelola."
              : `Anda ditetapkan sebagai tutor ${student}.`
          }
          timestamp={answeredAt}
        />
        <TimelineItem
          state="current"
          title="Jadwal les diatur"
          description="Pengelola mengatur jadwal les. Anda akan diberi tahu saat jadwal siap."
        />
      </Timeline>
    )
  }

  if (offer.status === "ditolak") {
    return (
      <Timeline aria-label="Progres penawaran">
        {received}
        <TimelineItem
          state="rejected"
          title="Anda menolak penawaran"
          description={[
            offer.decline && declineLabel(offer.decline.reason),
            offer.decline?.note,
            byManager && "Dicatat oleh pengelola",
          ]
            .filter(Boolean)
            .join(" · ")}
          timestamp={answeredAt}
        />
        <TimelineItem
          state="done"
          title="Dikembalikan ke pengelola"
          description={`Pengelola mencarikan tutor lain untuk ${student}.`}
          timestamp={answeredAt}
        />
      </Timeline>
    )
  }

  return (
    <Timeline aria-label="Progres penawaran">
      {received}
      <TimelineItem
        state="current"
        title="Menunggu jawaban Anda"
        description="Terima atau tolak penawaran ini."
      />
      <TimelineItem
        state="upcoming"
        title="Jadwal les diatur"
        description="Pengelola mengatur jadwal setelah Anda menerima."
      />
    </Timeline>
  )
}

/* "Penawaran / Tutor - Diterima" */
function AcceptedResult({ offer }: { offer: Offer }) {
  const navigate = useNavigate()
  return (
    <ResultScreen
      pageTitle="Penawaran"
      title="Penawaran diterima"
      description={`Pengelola akan mengatur jadwal les Anda dengan ${firstName(offer.student.name)}. Anda akan diberi tahu saat jadwal siap.`}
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
            Lihat penawaran lain
          </Button>
        </>
      }
    >
      <ResultOfferCard offer={offer} perspective="tutor" />
    </ResultScreen>
  )
}

export { DetailPenawaranTutor }
