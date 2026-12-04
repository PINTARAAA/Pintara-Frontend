import * as React from "react"

import { resolveFileUrl } from "@/lib/api"
import { cn } from "@/lib/styles"

/*
 * Avatar inisial (Figma: Avatar di Student switcher, Next session, Tutor
 * candidate). tone="subtle" = Primary/Surface/subtitle (di latar putih),
 * tone="inverse" = putih (di atas kartu biru).
 *
 * src = avatarUrl dari BE (temuan #52, relatif ke host BE). Foto menggantikan
 * inisial; bila gagal dimuat, avatar kembali ke inisial.
 */
function InitialsAvatar({
  initials,
  src,
  size = "md",
  tone = "subtle",
  className,
}: {
  initials: string
  src?: string | null
  size?: "sm" | "md"
  tone?: "subtle" | "inverse"
  className?: string
}) {
  const [failedSrc, setFailedSrc] = React.useState<string | null>(null)
  const photo = src && src !== failedSrc ? resolveFileUrl(src) : null

  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex shrink-0 items-center justify-center overflow-hidden rounded-full text-caption font-bold text-primary-text-primary",
        size === "sm" ? "size-7" : "size-9",
        tone === "inverse"
          ? "bg-grayscale-surface-default"
          : "bg-primary-surface-subtitle",
        className
      )}
    >
      {photo ? (
        <img
          src={photo}
          alt=""
          className="size-full object-cover"
          onError={() => setFailedSrc(src ?? null)}
        />
      ) : (
        initials
      )}
    </span>
  )
}

export { InitialsAvatar }
