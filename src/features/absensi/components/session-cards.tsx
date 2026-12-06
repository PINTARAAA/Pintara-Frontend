import * as React from "react"
import {
  ExternalLinkIcon,
  EyeIcon,
  FileTextIcon,
  PaperclipIcon,
  StarIcon,
} from "lucide-react"

import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components"
import type { AttendanceSession } from "@/types/absensi"
import { RATING_LABELS } from "@/features/absensi/lib"
import { resolveFileUrl } from "@/lib/api"
import { formatDateTime } from "@/lib/format"

/*
 * Kartu bersama Detail Sesi (W5) dan Riwayat Les / Detail sesi (W7):
 * catatan tutor + lampiran, dan ulasan wali (bintang 20px + komentar).
 *
 * Lampiran: bila BE mengirim `attachment.url` (TL-24), dokumentasi tutor
 * tampil dengan thumbnail (gambar) dan tombol "Lihat" yang membuka dialog
 * pratinjau gambar/PDF beserta "Buka di tab baru", sama seperti FileUpload.
 * Tanpa url (respons BE saat ini) hanya nama berkas yang ditampilkan.
 */
type Attachment = { name: string; url?: string }
type PreviewKind = "image" | "pdf"

function previewKindOf(name: string): PreviewKind | null {
  const ext = name.split(".").pop()?.toLowerCase()
  if (ext === "jpg" || ext === "jpeg" || ext === "png") return "image"
  if (ext === "pdf") return "pdf"
  return null
}

function attachmentsOf(session: AttendanceSession): Attachment[] {
  if (session.attachment) return [session.attachment]
  return session.attachments.map((name) => ({ name }))
}

function AttachmentPreviewDialog({
  name,
  src,
  kind,
  open,
  onOpenChange,
}: {
  name: string
  src: string
  kind: PreviewKind
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-ns-l sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle className="truncate pr-ns-2xl">{name}</DialogTitle>
        </DialogHeader>
        <div className="flex max-h-[70vh] min-h-40 items-center justify-center overflow-hidden rounded-(--comp-radius-md) bg-grayscale-surface-subtitle">
          {kind === "image" ? (
            <img
              src={src}
              alt={`Pratinjau ${name}`}
              className="max-h-[70vh] w-auto max-w-full object-contain"
            />
          ) : (
            <iframe
              src={src}
              title={`Pratinjau ${name}`}
              className="h-[70vh] w-full border-0"
            />
          )}
        </div>
        <Button
          variant="tertiary"
          className="w-fit justify-self-end"
          nativeButton={false}
          render={<a href={src} target="_blank" rel="noopener noreferrer" />}
        >
          <ExternalLinkIcon aria-hidden="true" />
          Buka di tab baru
        </Button>
      </DialogContent>
    </Dialog>
  )
}

function AttachmentItem({ file }: { file: Attachment }) {
  const [open, setOpen] = React.useState(false)
  const src = file.url ? resolveFileUrl(file.url) : null
  const kind = previewKindOf(file.name)
  return (
    <li className="flex items-center gap-ns-s rounded-md bg-grayscale-surface-subtitle px-ns-m py-ns-s text-caption text-grayscale-text-body">
      {src && kind === "image" ? (
        <img
          src={src}
          alt=""
          className="size-10 shrink-0 rounded-sm border border-grayscale-border-default object-cover"
        />
      ) : src && kind === "pdf" ? (
        <FileTextIcon aria-hidden="true" className="size-5 shrink-0" />
      ) : (
        <PaperclipIcon aria-hidden="true" className="size-5 shrink-0" />
      )}
      <span className="min-w-0 flex-1 truncate">{file.name}</span>
      {src && kind && (
        <>
          <Button
            variant="tertiary"
            size="sm"
            className="shrink-0"
            aria-label={`Lihat ${file.name}`}
            onClick={() => setOpen(true)}
          >
            <EyeIcon aria-hidden="true" />
            Lihat
          </Button>
          <AttachmentPreviewDialog
            name={file.name}
            src={src}
            kind={kind}
            open={open}
            onOpenChange={setOpen}
          />
        </>
      )}
    </li>
  )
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
              <AttachmentItem key={file.name} file={file} />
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
