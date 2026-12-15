import { format } from "date-fns"
import { id as localeId } from "date-fns/locale"

import {
  StatusBadge,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components"
import { SummaryRow } from "@/features/pendaftaran/components"
import { declineLabel } from "@/features/penawaran/api"
import type { Offer, OfferSummary } from "@/types/penawaran"
import { formatKm } from "@/features/penawaran/lib"
import { formatRupiah } from "@/lib/format"

type SummaryOffer = OfferSummary &
  Partial<Pick<Offer, "answeredAt" | "answeredBy">>

function OfferSummaryRows({
  offer,
  perspective = "pengelola",
}: {
  offer: SummaryOffer
  perspective?: "pengelola" | "tutor"
}) {
  const row = "w-[104px]"
  const tutorView = perspective === "tutor"
  return (
    <dl className="flex flex-col gap-ns-s">
      <SummaryRow label="Siswa" labelClassName={row}>
        {offer.student.name}, {offer.student.grade} {offer.student.level}
      </SummaryRow>
      {!tutorView && (
        <SummaryRow label="Tutor" labelClassName={row}>
          {offer.tutor.name}
        </SummaryRow>
      )}
      {offer.answeredAt && (
        <SummaryRow label="Dijawab oleh" labelClassName={row}>
          {offer.answeredBy === "tutor"
            ? tutorView
              ? "Anda"
              : "Tutor, di aplikasi"
            : "Pengelola LBB"}
          {", "}
          {format(offer.answeredAt, "d MMM yyyy, HH.mm", {
            locale: localeId,
          })}
        </SummaryRow>
      )}
      <SummaryRow label="Mata pelajaran" labelClassName={row}>
        {offer.subjects.join(", ")}
      </SummaryRow>
      <SummaryRow label="Jenis sesi" labelClassName={row}>
        {offer.sessionType.name}, {offer.sessionType.durationMinutes} menit
      </SummaryRow>
      <SummaryRow label="Jadwal diminta" labelClassName={row}>
        {offer.schedule}
      </SummaryRow>
      <SummaryRow label="Lokasi" labelClassName={row}>
        {offer.location}, {formatKm(offer.distanceKm)}
      </SummaryRow>
      <SummaryRow
        label={tutorView ? "Honor" : "Honor tutor"}
        labelClassName={row}
      >
        {formatRupiah(offer.sessionType.tutorHonorPerSession)} per sesi
      </SummaryRow>
    </dl>
  )
}

function OfferSummaryCard({
  offer,
  perspective = "pengelola",
  className,
}: {
  offer: SummaryOffer
  perspective?: "pengelola" | "tutor"
  className?: string
}) {
  return (
    <Card size="compact" className={className}>
      <CardHeader>
        <CardTitle>Ringkasan penawaran</CardTitle>
      </CardHeader>
      <CardContent>
        <OfferSummaryRows offer={offer} perspective={perspective} />
      </CardContent>
    </Card>
  )
}

function ResultOfferCard({
  offer,
  perspective = "pengelola",
}: {
  offer: Offer
  perspective?: "pengelola" | "tutor"
}) {
  const row = "w-[104px]"
  const tutorView = perspective === "tutor"
  const student = tutorView
    ? `${offer.student.name}, ${offer.student.grade} ${offer.student.level}`
    : offer.student.name
  return (
    <Card size="compact" className="w-full">
      <CardHeader>
        <CardTitle>Penawaran</CardTitle>
      </CardHeader>
      <CardContent>
        <dl className="flex flex-col gap-ns-m">
          {offer.status === "ditolak" ? (
            <>
              <SummaryRow
                label={tutorView ? "Siswa" : "Tutor"}
                labelClassName={row}
              >
                {tutorView ? student : offer.tutor.name}
              </SummaryRow>
              <SummaryRow label="Alasan" labelClassName={row}>
                {offer.decline && declineLabel(offer.decline.reason)}
              </SummaryRow>
            </>
          ) : (
            <>
              <SummaryRow label="Siswa" labelClassName={row}>
                {student}
              </SummaryRow>
              <SummaryRow
                label={tutorView ? "Mata pelajaran" : "Tutor"}
                labelClassName={row}
              >
                {tutorView ? offer.subjects.join(", ") : offer.tutor.name}
              </SummaryRow>
            </>
          )}
          {offer.status !== "menunggu_konfirmasi" && (
            <SummaryRow label="Status" labelClassName={row}>
              <StatusBadge category="penawaran_tutor" status={offer.status} />
            </SummaryRow>
          )}
        </dl>
      </CardContent>
    </Card>
  )
}

export { OfferSummaryCard, OfferSummaryRows, ResultOfferCard }
