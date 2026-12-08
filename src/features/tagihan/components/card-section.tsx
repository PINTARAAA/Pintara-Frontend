import type * as React from "react"

import { Separator } from "@/components"
import { cn } from "@/lib/styles"

/*
 * Bagian di dalam satu kartu detail yang padat (Rincian Tagihan pengelola,
 * Detail Tagihan & Detail Pembayaran wali): judul kecil (caption tebal),
 * isi opsional di kanan judul (mis. badge), deskripsi, lalu isi. Antarbagian
 * dipisah CardSectionDivider.
 */
function CardSection({
  title,
  aside,
  description,
  children,
  className,
}: {
  title: React.ReactNode
  aside?: React.ReactNode
  description?: React.ReactNode
  children: React.ReactNode
  className?: string
}) {
  return (
    <section className={cn("flex flex-col gap-ns-s", className)}>
      <div className="flex flex-col gap-ns-3xs">
        <div className="flex items-center justify-between gap-ns-m">
          <h3 className="text-caption leading-normal font-bold text-grayscale-text-subtitle">
            {title}
          </h3>
          {aside != null && <div className="shrink-0">{aside}</div>}
        </div>
        {description && (
          <p className="text-caption leading-normal text-grayscale-text-caption">
            {description}
          </p>
        )}
      </div>
      {children}
    </section>
  )
}

function CardSectionDivider() {
  return <Separator className="bg-grayscale-border-default" />
}

export { CardSection, CardSectionDivider }
