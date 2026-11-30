import type * as React from "react"

import pintaraMark from "@/assets/pintara-mark.png"
import { SpinnerRing } from "@/components/ui/spinner"
import { cn } from "@/lib/styles"

/*
 * Brand loader · Figma PINTARA → Components → 06 · Feedback & Overlay → Loader
 *
 * Logo 56px di dalam cincin 80px (stroke 4) yang berputar, lalu label
 * Subtitle/Regular Grayscale/Text/subtitle berjarak 20px. Untuk layar
 * memuat penuh; area kecil memakai Spinner.
 *
 * <BrandLoader label="Memuat halaman…" />
 * <BrandLoader showLabel={false} />   label tetap dibacakan pembaca layar
 */
function BrandLoader({
  label = "Memuat halaman…",
  showLabel = true,
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  /* null bila teks status sudah ada di luar komponen */
  label?: string | null
  showLabel?: boolean
}) {
  return (
    <div
      data-slot="brand-loader"
      role="status"
      className={cn("flex flex-col items-center gap-ns-xl", className)}
      {...props}
    >
      <div className="relative grid size-20 place-items-center">
        <SpinnerRing size={80} stroke={4} className="absolute inset-0" />
        <img src={pintaraMark} alt="" width={56} height={55} />
      </div>
      {label != null &&
        (showLabel ? (
          <p className="text-subtitle leading-[normal] text-grayscale-text-subtitle">
            {label}
          </p>
        ) : (
          <span className="sr-only">{label}</span>
        ))}
    </div>
  )
}

export { BrandLoader }
