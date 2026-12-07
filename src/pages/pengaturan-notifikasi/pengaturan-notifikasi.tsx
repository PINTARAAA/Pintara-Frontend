import { Navigate } from "react-router"

/*
 * Daftar pengaturan notifikasi kini ditanam di halaman Lainnya pengelola.
 * Route lama dipertahankan sebagai pengalihan agar tautan/buku lama tidak
 * berakhir buntu.
 */
export default function PengaturanNotifikasiRoute() {
  return <Navigate to="/pengelola/lainnya" replace />
}
