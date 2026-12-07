import { StarIcon } from "lucide-react"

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
import { formatDateTime } from "@/lib/format"

/*
 * Kartu bersama Detail Sesi (W5), Riwayat Les / Detail sesi (W7), dan
 * Ajukan Keberatan:
 * catatan tutor + lampiran, dan ulasan wali (bintang 20px + komentar).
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

export { NotesCard, ReviewCard }
