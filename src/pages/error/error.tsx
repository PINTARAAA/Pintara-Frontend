import { HouseIcon, RefreshCwIcon, TriangleAlertIcon } from "lucide-react"
import { isRouteErrorResponse, useRouteError } from "react-router"

import { Button } from "@/components/ui/button"

/*
 * Error boundary tingkat route: tampil bila halaman gagal dimuat atau
 * terjadi error saat render, agar aplikasi tidak berakhir di layar putih.
 *
 * Figma PINTARA → UI Screen → Umum → 00 · Gagal Dimuat
 * - Default: error render/JS, menyarankan cek koneksi lalu muat ulang.
 * - Kode error: respons route (isRouteErrorResponse), label "Kode error {status}"
 *   di atas judul.
 * Latar polos tanpa kartu (sama seperti layar Memuat), ikon peringatan di
 * lingkaran merah berhalo, tombol Muat ulang + Kembali ke beranda (mobile
 * bertumpuk selebar 280px, desktop berdampingan), hak cipta di bawah.
 */
export default function RouteError() {
  const error = useRouteError()
  const status = isRouteErrorResponse(error) ? error.status : null

  if (import.meta.env.DEV) console.error(error)

  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center bg-grayscale-surface-default px-ns-2xl">
      <div className="flex flex-col items-center gap-ns-2xl text-center">
        <div
          aria-hidden="true"
          className="grid size-26 place-items-center rounded-full bg-error-subtle/50 lg:size-30"
        >
          <div className="grid size-18 place-items-center rounded-full bg-error-subtle text-error lg:size-20">
            <TriangleAlertIcon className="size-9 lg:size-10" />
          </div>
        </div>

        <div className="flex flex-col items-center gap-ns-s">
          {status != null && (
            <p className="rounded-full bg-grayscale-surface-subtitle px-ns-m py-ns-2xs text-caption leading-[normal] font-bold text-grayscale-text-caption">
              Kode error {status}
            </p>
          )}
          <h1 className="text-headline font-bold text-grayscale-text-title lg:text-h4">
            Halaman gagal dimuat
          </h1>
          <p className="max-w-75 text-subtitle leading-[normal] text-grayscale-text-subtitle lg:max-w-110 lg:text-body lg:leading-[normal]">
            {status != null
              ? "Server sedang mengalami kendala. Silakan coba lagi dalam beberapa saat."
              : "Terjadi kendala saat menampilkan halaman. Periksa koneksi internet Anda, lalu muat ulang."}
          </p>
        </div>

        <div className="flex w-70 flex-col gap-ns-m lg:w-auto lg:flex-row">
          <Button onClick={() => window.location.reload()}>
            <RefreshCwIcon />
            Muat ulang
          </Button>
          {/* Muat penuh: state router yang error ikut dibersihkan */}
          <Button
            variant="secondary"
            onClick={() => window.location.assign("/")}
          >
            <HouseIcon />
            Kembali ke beranda
          </Button>
        </div>
      </div>

      <p className="absolute inset-x-0 bottom-ns-2xl text-center text-caption leading-[normal] text-grayscale-text-caption lg:bottom-14">
        © {new Date().getFullYear()} LBB Jelajah Ilmu
      </p>
    </main>
  )
}
