import * as React from "react"
import {
  ExternalLinkIcon,
  EyeIcon,
  FileTextIcon,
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
 *   PDF + src    : kartu berkas + tombol "Lihat" yang membuka dialog PDF
 *   tanpa src    : kartu berkas berisi nama saja (BE belum mengirim url)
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

function AttachmentPreview({
  name,
  src,
  className,
}: {
  name: string
  src?: string | null
  className?: string
}) {
  const [open, setOpen] = React.useState(false)
  const kind = previewKindOf(name)

  if (!src || !kind) {
    return (
      <div className={cn(FILE_CARD, className)}>
        <PaperclipIcon aria-hidden="true" className="size-5 shrink-0" />
        <span className="min-w-0 flex-1 truncate">{name}</span>
      </div>
    )
  }

  const dialog = (
    <AttachmentPreviewDialog
      name={name}
      src={src}
      kind={kind}
      open={open}
      onOpenChange={setOpen}
    />
  )

  if (kind === "image") {
    return (
      <figure className={cn("flex w-fit max-w-full flex-col gap-ns-xs", className)}>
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
        {dialog}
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
        aria-label={`Lihat ${name}`}
        onClick={() => setOpen(true)}
      >
        <EyeIcon aria-hidden="true" />
        Lihat
      </Button>
      {dialog}
    </div>
  )
}

export { AttachmentPreview }
