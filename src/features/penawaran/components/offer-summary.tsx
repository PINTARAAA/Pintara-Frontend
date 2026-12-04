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

/*
 * Kartu "Ringkasan penawaran" (P4 · Buat penawaran & Detail), label 104px.
 * perspective="tutor" (T8 · Penawaran Mengajar): tanpa baris Tutor, "Tarif
 * tutor" menjadi "Honor". Kedua perspektif menampilkan baris "Dijawab oleh"
 * bila sudah dijawab (tutor di aplikasi atau dicatat pengelola, temuan #41).
 */
function OfferSummaryCard({
  offer,
  perspective = "pengelola",
  className,
}: {
  offer: OfferSummary & Partial<Pick<Offer, "answeredAt" | "answeredBy">>
  perspective?: "pengelola" | "tutor"
  className?: string
}) {
  const row = "w-[104px]"
  const tutorView = perspective === "tutor"
  return (
    <Card size="compact" className={className}>
      <CardHeader>
        <CardTitle>Ringkasan penawaran</CardTitle>
      </CardHeader>
      <CardContent>
        <dl className="gap-ns-m flex flex-col">
          <SummaryRow label="Siswa" labelClassName={row}>
            {offer.student.name} · {offer.student.grade} {offer.student.level}
          </SummaryRow>
          {!tutorView && (
            <SummaryRow label="Tutor" labelClassName={row}>
              {offer.tutor.name}
            </SummaryRow>
          )}
          {offer.answeredAt && (
            <SummaryRow label="Dijawab oleh" labelClassName={row}>
              {/* Tanpa answeredBy = dicatat pengelola sebelum temuan #41 */}
              {offer.answeredBy === "tutor"
                ? tutorView
                  ? "Anda"
                  : "Tutor, di aplikasi"
                : "Pengelola LBB"}{" "}
              ·{" "}
              {format(offer.answeredAt, "d MMM yyyy, HH.mm", {
                locale: localeId,
              })}
            </SummaryRow>
          )}
          <SummaryRow label="Mata pelajaran" labelClassName={row}>
            {offer.subjects.join(", ")}
          </SummaryRow>
          <SummaryRow label="Jadwal diminta" labelClassName={row}>
            {offer.schedule}
          </SummaryRow>
          <SummaryRow label="Lokasi" labelClassName={row}>
            {offer.location} · {formatKm(offer.distanceKm)}
          </SummaryRow>
          <SummaryRow
            label={tutorView ? "Honor" : "Tarif tutor"}
            labelClassName={row}
          >
            {formatRupiah(offer.rate)} per sesi
          </SummaryRow>
        </dl>
      </CardContent>
    </Card>
  )
}

/*
 * Kartu "Penawaran" pada layar hasil (Diterima · Ditolak).
 * perspective="tutor": baris Siswa (dengan kelas) menggantikan Tutor, dan
 * Mata pelajaran menggantikan Tutor pada hasil diterima.
 */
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
    ? `${offer.student.name} · ${offer.student.grade} ${offer.student.level}`
    : offer.student.name
  return (
    <Card size="compact" className="w-full">
      <CardHeader>
        <CardTitle>Penawaran</CardTitle>
      </CardHeader>
      <CardContent>
        <dl className="gap-ns-m flex flex-col">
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

export { OfferSummaryCard, ResultOfferCard }
