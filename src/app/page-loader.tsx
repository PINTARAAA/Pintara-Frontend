import * as React from "react"

import { BrandLoader } from "@/components/ui/brand-loader"
import { Button } from "@/components/ui/button"

/* Setelah selama ini tanpa hasil, tampilkan state "Lambat" */
const SLOW_AFTER_MS = 10_000

/*
 * Layar memuat penuh · Figma PINTARA → UI Screen → Umum → 00 · Memuat
 *
 * Default: latar putih (sama dengan background_color PWA agar tidak
 * berkedip dari splash), Brand loader di tengah, hak cipta di bawah
 * (24px mobile, 56px desktop, sama seperti halaman masuk).
 * Lambat (≥ 10 s): label disembunyikan, judul "Masih memuat…" + pesan
 * koneksi, dan tombol Muat ulang; jarak 40px di atas judul & tombol.
 */
export function PageLoader() {
  const [slow, setSlow] = React.useState(false)

  React.useEffect(() => {
    const timer = window.setTimeout(() => setSlow(true), SLOW_AFTER_MS)
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center bg-grayscale-surface-default px-ns-2xl">
      <BrandLoader label={slow ? null : "Memuat halaman…"} />

      {slow && (
        <>
          <div className="mt-ns-4xl flex flex-col items-center gap-ns-2xs text-center">
            <p className="text-body leading-[normal] font-bold text-grayscale-text-title">
              Masih memuat…
            </p>
            <p className="max-w-70 text-subtitle leading-[normal] text-grayscale-text-subtitle">
              Koneksi tampaknya lambat. Periksa internet Anda, lalu muat ulang
              halaman.
            </p>
          </div>
          <Button
            className="mt-ns-4xl"
            onClick={() => window.location.reload()}
          >
            Muat ulang
          </Button>
        </>
      )}

      <p className="absolute inset-x-0 bottom-ns-2xl text-center text-caption leading-[normal] text-grayscale-text-caption lg:bottom-14">
        © {new Date().getFullYear()} LBB Jelajah Ilmu
      </p>
    </div>
  )
}
