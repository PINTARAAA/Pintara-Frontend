import type * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { ChevronRightIcon } from "lucide-react"

import { cn } from "@/lib/styles"

/*
 * Link · Figma PINTARA → Components → 01 · Actions → Link
 *
 * Teks link untuk navigasi ("Lihat semua", "Lihat jadwal"). Button tetap
 * untuk aksi. Tanpa latar di semua state.
 *
 * Size  : md (Medium, tinggi 44, teks Body/Bold 16, ikon 20)
 *         sm (Small, tinggi 36, teks Subtitle/Bold 13, ikon 16) → header seksi
 * Icon  : chevron={true} → chevron kanan, gap 4 (bergeser 2px saat hover)
 * State : Default Primary/500 · Hover Primary/700 + garis bawah 1,5px ·
 *         Pressed Primary/800 + garis bawah · Focus ring 2px · Disabled abu.
 * Mobile: tanpa hover; area sentuh Small diperluas ke 44px tanpa mengubah
 *         layout (pseudo-element).
 *
 * Elemen bawaan <a>. Untuk navigasi internal: render={<RouterLink to="…" />};
 * untuk toggle di halaman: render={<button type="button" />}.
 */
const linkVariants = cva(
  [
    "group/link relative inline-flex w-fit shrink-0 items-center gap-ns-2xs rounded-sm px-ns-2xs font-bold leading-none whitespace-nowrap text-primary-text-link outline-none select-none",
    "decoration-[1.5px] underline-offset-[3px] transition-colors",
    "hover:text-primary-text-link-hover hover:underline",
    "active:text-primary-text-link-pressed active:underline",
    "focus-visible:ring-2 focus-visible:ring-primary-border-lighter",
    "aria-disabled:pointer-events-none aria-disabled:text-grayscale-text-disabled data-disabled:pointer-events-none data-disabled:text-grayscale-text-disabled disabled:pointer-events-none disabled:text-grayscale-text-disabled",
    /* Area sentuh min. 44px di perangkat sentuh */
    "pointer-coarse:before:absolute pointer-coarse:before:inset-x-0 pointer-coarse:before:top-1/2 pointer-coarse:before:h-11 pointer-coarse:before:-translate-y-1/2 pointer-coarse:before:content-['']",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg]:transition-transform hover:[&_svg]:translate-x-0.5",
  ],
  {
    variants: {
      size: {
        md: "h-11 text-body [&_svg:not([class*='size-'])]:size-5",
        sm: "h-9 text-subtitle [&_svg:not([class*='size-'])]:size-4",
      },
    },
    defaultVariants: { size: "md" },
  }
)

type LinkProps = useRender.ComponentProps<"a"> &
  VariantProps<typeof linkVariants> & {
    /* Icon=Right */
    chevron?: boolean
    disabled?: boolean
  }

function Link({
  className,
  size = "md",
  chevron = false,
  disabled = false,
  render,
  children,
  ...props
}: LinkProps) {
  return useRender({
    defaultTagName: "a",
    render,
    props: mergeProps<"a">(
      {
        "data-slot": "link",
        "data-size": size,
        "aria-disabled": disabled || undefined,
        tabIndex: disabled ? -1 : undefined,
        className: cn(linkVariants({ size }), className),
        children: (
          <>
            {children}
            {chevron && <ChevronRightIcon aria-hidden="true" strokeWidth={2} />}
          </>
        ),
      } as React.ComponentProps<"a">,
      props
    ),
  })
}

// eslint-disable-next-line react-refresh/only-export-components
export { Link, linkVariants }
