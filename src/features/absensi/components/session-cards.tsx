import { StarIcon } from "lucide-react"

import * as React from "react"

import {
  AttachmentPreview,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components"
import type { AttendanceSession } from "@/types/absensi"
import { RATING_LABELS } from "@/features/absensi/lib"
import { resolveFileUrl } from "@/lib/api"
import { cn } from "@/lib/styles"
import { formatDateTime } from "@/lib/format"

/*
 * Kartu bersama Detail Sesi (W5), Riwayat Les / Detail sesi (W7), dan
 * Ajukan Keberatan:
 * catatan tutor + lampiran, dan ulasan wali (bintang 20px + komentar).
 *
 * SessionSummaryCard · Figma "Card / Ringkasan sesi" (W5 & W7, versi padat):
 * judul + badge satu baris, strip fakta di permukaan surface-subtitle (grid
 * 2 kolom di mobile, satu baris berpemisah di ≥ lg), lalu catatan tutor
 * dengan lampiran sebagai thumbnail 88×66 yang membuka pratinjau.
 *
 * Lampiran: bila BE mengirim `attachment.url` (TL-24), dokumentasi tutor
 * tampil sebagai gambar (atau PDF dengan tombol Buka ke tab baru) lewat
 * AttachmentPreview, sama seperti Detail Presensi tutor. Tanpa url hanya
 * nama berkas yang ditampilkan. Dipakai juga di Ajukan Keberatan.
 */
type Attachment = { name: string; url?: string }

function attachmentsOf(session: AttendanceSession): Attachment[] {
  if (session.attachment) return [session.attachment]
  return session.attachments.map((name) => ({ name }))
}

function NotesCard({
  session,
  title = "Catatan & Dokumentasi",
  className,
}: {
  session: AttendanceSession
  title?: string
  className?: string
}) {
  const files = attachmentsOf(session)
  return (
    <Card size="compact" className={className}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p>{session.notes || "Tutor tidak menambahkan catatan."}</p>
        {files.length > 0 && (
          <ul className="flex flex-col gap-ns-m" aria-label="Lampiran">
            {files.map((file) => (
              <li key={file.name}>
                <AttachmentPreview
                  name={file.name}
                  src={file.url ? resolveFileUrl(file.url) : null}
                />
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}

type SessionFact = {
  label: string
  value: React.ReactNode
  /* Kolom yang boleh melebar di strip desktop (mis. Tutor, Materi) */
  grow?: boolean
}

function SessionSummaryCard({
  title,
  badge,
  facts,
  session,
  notesTitle,
  children,
  className,
}: {
  title: React.ReactNode
  badge?: React.ReactNode
  facts: SessionFact[]
  /* Bila diisi, catatan tutor + lampiran tampil di bawah strip */
  session?: AttendanceSession
  notesTitle?: string
  /* Isi tambahan di bawah strip, mis. alasan sesi tidak terlaksana */
  children?: React.ReactNode
  className?: string
}) {
  const files = session ? attachmentsOf(session) : []
  return (
    <Card size="compact" className={cn("gap-ns-l", className)}>
      <div className="flex items-start justify-between gap-ns-m">
        <CardTitle>{title}</CardTitle>
        {badge != null && <div className="shrink-0">{badge}</div>}
      </div>
      <dl className="grid grid-cols-2 gap-ns-m rounded-(--comp-radius-sm) bg-grayscale-surface-subtitle p-ns-m lg:flex lg:gap-ns-l lg:px-ns-l">
        {facts.map((fact, i) => (
          <div
            key={fact.label}
            className={cn(
              "flex min-w-0 flex-col gap-ns-3xs",
              i > 0 && "lg:border-l lg:border-grayscale-border-default lg:pl-ns-l",
              fact.grow ? "lg:flex-1" : "lg:shrink-0"
            )}
          >
            <dt className="text-caption leading-normal text-grayscale-text-subtitle">
              {fact.label}
            </dt>
            <dd className="text-subtitle leading-normal font-bold text-grayscale-text-title">
              {fact.value}
            </dd>
          </div>
        ))}
      </dl>
      {children}
      {session && (
        <section className="flex flex-col gap-ns-s">
          <h4 className="text-subtitle leading-normal font-bold text-grayscale-text-title">
            {notesTitle ?? "Catatan & Dokumentasi"}
          </h4>
          <p className="leading-normal">
            {session.notes || "Tutor tidak menambahkan catatan."}
          </p>
          {files.length > 0 && (
            <ul className="flex flex-wrap gap-ns-s pt-ns-2xs" aria-label="Lampiran">
              {files.map((file) => (
                <li key={file.name}>
                  <AttachmentPreview
                    variant="thumbnail"
                    name={file.name}
                    src={file.url ? resolveFileUrl(file.url) : null}
                  />
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </Card>
  )
}

/* Ulasan yang sudah dikirim wali */
function ReviewCard({
  review,
  className,
}: {
  review: NonNullable<AttendanceSession["review"]>
  className?: string
}) {
  return (
    <Card size="compact" className={className}>
      <CardHeader>
        <CardTitle>Ulasan Anda</CardTitle>
        <CardDescription>
          Dikirim {formatDateTime(review.submittedAt)}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-ns-s">
          <span
            className="flex gap-ns-2xs"
            role="img"
            aria-label={`${review.rating} dari 5 bintang, ${RATING_LABELS[review.rating - 1]}`}
          >
            {Array.from({ length: 5 }, (_, i) => (
              <StarIcon
                key={i}
                aria-hidden="true"
                strokeWidth={2}
                className={
                  i < review.rating
                    ? "size-5 fill-warning text-warning"
                    : "size-5 text-grayscale-text-body"
                }
              />
            ))}
          </span>
        </div>
        {review.comment && <p>{review.comment}</p>}
      </CardContent>
    </Card>
  )
}

export { NotesCard, ReviewCard, SessionSummaryCard }
export type { SessionFact }
