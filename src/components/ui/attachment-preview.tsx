import * as React from "react"
import {
  ExternalLinkIcon,
  FileTextIcon,
  ImageIcon,
  PaperclipIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { cn } from "@/lib/styles"

/*
 * Pratinjau lampiran yang sudah tersimpan di server (dokumentasi sesi).
 *
 *   gambar + src : gambarnya langsung tampil (maks. 320×240, rasio asli);
 *                  klik membuka dialog ukuran penuh + "Buka di tab baru"
 *   PDF + src    : kartu berkas + tombol "Buka" ke tab baru. Tidak memakai
 *                  iframe: BE mengirim `/uploads` dengan X-Frame-Options
 *                  SAMEORIGIN, jadi PDF dari origin BE diblokir di dalam dialog
 *   tanpa src    : kartu berkas berisi nama saja (BE belum mengirim url)
 *
 * variant="thumbnail" (kartu Ringkasan sesi wali): kotak 88×66 + nama berkas
 * satu baris. Gambar membuka dialog yang sama, PDF membuka tab baru, tanpa
 * src hanya ikon (tidak bisa diklik).
 *
 * `src` sudah berupa url absolut (pemanggil memakai `resolveFileUrl`), jadi
 * komponen ini tidak bergantung pada lapisan API. Pratinjau berkas lokal
 * sebelum diunggah ada di FileUpload.
 */
type PreviewKind = "image" | "pdf"

function previewKindOf(name: string): PreviewKind | null {
  const ext = name.split(".").pop()?.toLowerCase()
  if (ext === "jpg" || ext === "jpeg" || ext === "png") return "image"
  if (ext === "pdf") return "pdf"
  return null
}

const FILE_CARD =
  "flex items-center gap-ns-s rounded-md bg-grayscale-surface-subtitle px-ns-m py-ns-s text-caption text-grayscale-text-body"

function ImagePreviewDialog({
  name,
  src,
  open,
  onOpenChange,
}: {
  name: string
  src: string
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
          <img
            src={src}
            alt={`Pratinjau ${name}`}
            className="max-h-[70vh] w-auto max-w-full object-contain"
          />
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

/*
 * Ukuran thumbnail: default 88×66 (dokumentasi sesi, gambar dipangkas),
 * large 160×120 (bukti pembayaran, gambar utuh agar struk tidak terpotong)
 */
const THUMB_SIZE = {
  default: { box: "h-16.5 w-22", figure: "w-22", img: "object-cover" },
  large: { box: "h-30 w-40", figure: "w-40", img: "object-contain" },
} as const

const THUMB_BOX =
  "flex items-center justify-center overflow-hidden rounded-(--comp-radius-sm) border border-grayscale-border-default bg-grayscale-surface-subtitle text-grayscale-text-body [&_svg]:size-6"

function AttachmentThumbnail({
  name,
  src,
  kind,
  size = "default",
  className,
}: {
  name: string
  src?: string | null
  kind: PreviewKind | null
  size?: keyof typeof THUMB_SIZE
  className?: string
}) {
  const box = cn(THUMB_BOX, THUMB_SIZE[size].box)
  const [open, setOpen] = React.useState(false)
  const icon =
    kind === "pdf" ? (
      <FileTextIcon aria-hidden="true" />
    ) : kind === "image" ? (
      <ImageIcon aria-hidden="true" />
    ) : (
      <PaperclipIcon aria-hidden="true" />
    )
  const interactive =
    "cursor-pointer outline-none transition-colors hover:border-primary-border-lighter focus-visible:ring-2 focus-visible:ring-primary-border-lighter"

  return (
    <figure
      className={cn(
        "flex flex-col gap-ns-2xs",
        THUMB_SIZE[size].figure,
        className,
      )}
    >
      {src && kind === "image" ? (
        <button
          type="button"
          aria-label={`Lihat ${name}`}
          onClick={() => setOpen(true)}
          className={cn(box, interactive, "cursor-zoom-in")}
        >
          <img
            src={src}
            alt={`Dokumentasi ${name}`}
            className={cn("size-full", THUMB_SIZE[size].img)}
          />
        </button>
      ) : src && kind === "pdf" ? (
        <a
          href={src}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Buka ${name} di tab baru`}
          className={cn(box, interactive)}
        >
          {icon}
        </a>
      ) : (
        <span className={box}>{icon}</span>
      )}
      <figcaption
        className="truncate text-caption text-grayscale-text-body"
        title={name}
      >
        {name}
      </figcaption>
      {src && kind === "image" && (
        <ImagePreviewDialog
          name={name}
          src={src}
          open={open}
          onOpenChange={setOpen}
        />
      )}
    </figure>
  )
}

function AttachmentPreview({
  name,
  src,
  variant = "default",
  thumbnailSize = "default",
  className,
}: {
  name: string
  src?: string | null
  variant?: "default" | "thumbnail"
  /* Hanya untuk variant="thumbnail" */
  thumbnailSize?: keyof typeof THUMB_SIZE
  className?: string
}) {
  const [open, setOpen] = React.useState(false)
  const kind = previewKindOf(name)

  if (variant === "thumbnail") {
    return (
      <AttachmentThumbnail
        name={name}
        src={src}
        kind={kind}
        size={thumbnailSize}
        className={className}
      />
    )
  }

  if (!src || !kind) {
    return (
      <div className={cn(FILE_CARD, className)}>
        <PaperclipIcon aria-hidden="true" className="size-5 shrink-0" />
        <span className="min-w-0 flex-1 truncate">{name}</span>
      </div>
    )
  }

  if (kind === "image") {
    return (
      <figure
        className={cn("flex w-fit max-w-full flex-col gap-ns-xs", className)}
      >
        <button
          type="button"
          aria-label={`Lihat ${name}`}
          onClick={() => setOpen(true)}
          className="w-fit max-w-full cursor-zoom-in overflow-hidden rounded-(--comp-radius-md) border border-grayscale-border-default outline-none focus-visible:ring-2 focus-visible:ring-primary-border-lighter"
        >
          <img
            src={src}
            alt={`Dokumentasi ${name}`}
            className="block max-h-60 w-auto max-w-full object-contain sm:max-w-80"
          />
        </button>
        <figcaption className="truncate text-caption text-grayscale-text-body">
          {name}
        </figcaption>
        <ImagePreviewDialog
          name={name}
          src={src}
          open={open}
          onOpenChange={setOpen}
        />
      </figure>
    )
  }

  return (
    <div className={cn(FILE_CARD, className)}>
      <FileTextIcon aria-hidden="true" className="size-5 shrink-0" />
      <span className="min-w-0 flex-1 truncate">{name}</span>
      <Button
        variant="tertiary"
        size="sm"
        className="shrink-0"
        aria-label={`Buka ${name} di tab baru`}
        nativeButton={false}
        render={<a href={src} target="_blank" rel="noopener noreferrer" />}
      >
        <ExternalLinkIcon aria-hidden="true" />
        Buka
      </Button>
    </div>
  )
}

export { AttachmentPreview }
