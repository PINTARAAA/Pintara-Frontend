import * as React from "react"
import { useQuery } from "@tanstack/react-query"
import { format } from "date-fns"
import { id as localeId } from "date-fns/locale"
import { Link, useNavigate, useParams } from "react-router"

import {
  DetailScreen,
  ResultScreen,
  RESULT_BUTTON_DESKTOP,
  StatusBadge,
  Button,
  Card,
  CardTitle,
  DataState,
  Timeline,
  TimelineItem,
} from "@/components"
import { declineLabel, offerQuery } from "@/features/penawaran/api"
import type { Offer } from "@/types/penawaran"
import {
  OfferSummaryRows,
  ResultOfferCard,
} from "@/features/penawaran/components"
import { CardSection, CardSectionDivider } from "@/features/tagihan/components"
import { useRecordAccepted } from "@/features/penawaran/hooks"
import { getErrorMessage } from "@/lib/api"
import { firstName } from "@/lib/format"
import { isNotFoundError } from "@/features/verifikasi/api"

const LES = "/pengelola/les"
const stamp = (date: Date) => format(date, "d MMM, HH.mm", { locale: localeId })
const stampLong = (date: Date) =>
  format(date, "d MMM yyyy, HH.mm", { locale: localeId })

function DetailPenawaran() {
  const { offerId = "" } = useParams()
  const navigate = useNavigate()
  const query = useQuery(offerQuery(offerId))
  const offer = query.data
  const [accepted, setAccepted] = React.useState<Offer | null>(null)

  const accept = useRecordAccepted({
    offerId,
    onAccepted: setAccepted,
    onAlreadyAnswered: () => void query.refetch(),
  })

  if (accepted) {
    return <AcceptedResult offer={accepted} />
  }

  return (
    <DetailScreen
      title="Detail Penawaran"
      backLabel="Penawaran"
      backTo="/pengelola/les/penawaran"
      desktopHeader="page"
      desktopActions="header"
      desktopWidth="wide"
      footer={
        offer && (
          <Actions
            offer={offer}
            onAccept={() => accept.mutate()}
            accepting={accept.isPending}
          />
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
            description="Penawaran ini mungkin sudah dihapus."
            action={{
              label: "Kembali ke Penawaran",
              onClick: () =>
                navigate("/pengelola/les/penawaran", { replace: true }),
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
          <Card size="compact" className="gap-ns-l">
            <div className="flex flex-col gap-ns-s">
              <div className="flex items-start justify-between gap-ns-m">
                <CardTitle>
                  {offer.student.name} dan {offer.tutor.name}
                </CardTitle>
                <div className="shrink-0">
                  <StatusBadge
                    category="penawaran_tutor"
                    status={offer.status}
                  />
                </div>
              </div>
              <p className="text-caption leading-normal text-grayscale-text-caption">
                Dikirim {stampLong(offer.sentAt)}
              </p>
            </div>

            <CardSectionDivider />

            <div className="@container">
              <div className="grid gap-ns-l @3xl:grid-cols-2 @3xl:gap-ns-3xl">
                <CardSection title="Ringkasan penawaran">
                  <OfferSummaryRows offer={offer} />
                </CardSection>
                <CardSection title="Progres penugasan">
                  <OfferTimeline offer={offer} />
                </CardSection>
              </div>
            </div>

            {offer.message && (
              <>
                <CardSectionDivider />
                <CardSection title="Pesan untuk tutor">
                  <p className="text-subtitle leading-normal text-grayscale-text-body">
                    {offer.message}
                  </p>
                </CardSection>
              </>
            )}
          </Card>
        </>
      ) : null}
    </DetailScreen>
  )
}

function OfferTimeline({ offer }: { offer: Offer }) {
  const sent = (
    <TimelineItem
      state="done"
      title="Penawaran dikirim"
      description={`Notifikasi terkirim ke ${offer.tutor.shortName}.`}
      timestamp={stamp(offer.sentAt)}
    />
  )

  if (offer.status === "diterima") {
    return (
      <Timeline aria-label="Progres penugasan">
        {sent}
        <TimelineItem
          state="done"
          title="Tutor menerima"
          description={`${offer.tutor.shortName} ditetapkan sebagai tutor ${firstName(offer.student.name)}.`}
          timestamp={offer.answeredAt && stamp(offer.answeredAt)}
        />
        <TimelineItem
          state="current"
          title="Atur jadwal les"
          description="Tentukan jadwal rutin dan pertemuan pertama."
        />
      </Timeline>
    )
  }

  if (offer.status === "ditolak") {
    return (
      <Timeline aria-label="Progres penugasan">
        {sent}
        <TimelineItem
          state="rejected"
          title="Tutor menolak"
          description={[
            offer.decline && declineLabel(offer.decline.reason),
            offer.decline?.note,
          ]
            .filter(Boolean)
            .join(". ")}
          timestamp={offer.answeredAt && stamp(offer.answeredAt)}
        />
        <TimelineItem
          state="current"
          title="Cari tutor lain"
          description={`${firstName(offer.student.name)} kembali ke daftar pencocokan.`}
        />
      </Timeline>
    )
  }

  return (
    <Timeline aria-label="Progres penugasan">
      {sent}
      <TimelineItem
        state="current"
        title="Menunggu jawaban tutor"
        description="Catat jawaban tutor di bawah setelah dikonfirmasi."
      />
      <TimelineItem
        state="upcoming"
        title="Atur jadwal les"
        description="Dilakukan setelah tutor menerima."
      />
    </Timeline>
  )
}

function Actions({
  offer,
  onAccept,
  accepting,
}: {
  offer: Offer
  onAccept: () => void
  accepting: boolean
}) {
  if (offer.status === "menunggu_konfirmasi") {
    return (
      <>
        <Button
          variant="secondary"
          nativeButton={false}
          render={<Link to={`${LES}/penawaran/${offer.id}/ditolak`} />}
        >
          Catat Ditolak
        </Button>
        <Button onClick={onAccept} disabled={accepting}>
          {accepting ? "Menyimpan…" : "Catat Diterima"}
        </Button>
      </>
    )
  }
  if (offer.status === "diterima") {
    return (
      <Button
        nativeButton={false}
        render={<Link to={`${LES}/jadwal/atur/${offer.id}`} />}
      >
        Atur Jadwal Les
      </Button>
    )
  }
  return (
    <Button
      nativeButton={false}
      render={<Link to={`${LES}/pencocokan/${offer.registrationId}`} />}
    >
      Cari Tutor Lain
    </Button>
  )
}

function AcceptedResult({ offer }: { offer: Offer }) {
  const navigate = useNavigate()
  return (
    <ResultScreen
      pageTitle="Penawaran"
      title={`${offer.tutor.shortName} menerima penawaran`}
      description={`Tutor sudah ditetapkan untuk ${firstName(offer.student.name)}. Lanjutkan dengan mengatur jadwal les.`}
      footer={
        <>
          <Button
            size="lg"
            className={RESULT_BUTTON_DESKTOP}
            nativeButton={false}
            render={<Link to={`${LES}/jadwal/atur/${offer.id}`} replace />}
          >
            Atur Jadwal Les
          </Button>
          <Button
            variant="tertiary"
            onClick={() =>
              navigate("/pengelola/les/penawaran", { replace: true })
            }
          >
            Nanti saja
          </Button>
        </>
      }
    >
      <ResultOfferCard offer={offer} />
    </ResultScreen>
  )
}

export { DetailPenawaran }
