import * as React from "react"
import { useNavigate } from "react-router"

/*
 * useGoBack · "Kembali" yang tidak pernah keluar dari aplikasi.
 *
 * Ada riwayat di dalam aplikasi (router menyimpan `idx` di history.state;
 * 0 = halaman pertama yang dibuka di tab ini) → kembali satu langkah.
 * Halaman dibuka langsung dari tautan notifikasi, WhatsApp, atau tab baru →
 * pindah ke `fallback` (halaman induk; bawaan Beranda peran) dan mengganti
 * entri riwayat, supaya tombol kembali browser tidak kembali ke sini.
 */
export function useGoBack(fallback = "/") {
  const navigate = useNavigate()
  return React.useCallback(() => {
    const state = window.history.state as { idx?: number } | null
    if ((state?.idx ?? 0) > 0) navigate(-1)
    else navigate(fallback, { replace: true })
  }, [navigate, fallback])
}
