import { detailPage, lazyScreen, type RoleRoutes } from "./route-helpers"

export const tutorRoutes: RoleRoutes = {
  tabs: {
    jadwal: lazyScreen(() =>
      import("@/features/jadwal/screens/jadwal-tutor").then(
        (m) => m.JadwalTutor
      )
    ),
    presensi: lazyScreen(() =>
      import("@/features/presensi/screens/presensi").then((m) => m.Presensi)
    ),
    riwayat: lazyScreen(() =>
      import("@/features/presensi/screens/riwayat-tutor").then(
        (m) => m.RiwayatTutor
      )
    ),
    akun: lazyScreen(() =>
      import("@/features/akun/screens/akun-tutor").then((m) => m.AkunTutor)
    ),
  },
  routes: [
    detailPage("honor", "Honor", () =>
      import("@/features/keuangan/screens/honor-tutor").then(
        (m) => m.HonorTutor
      )
    ),
    detailPage("honor/:month", "Rincian Honor", () =>
      import("@/features/keuangan/screens/rincian-honor").then(
        (m) => m.RincianHonorTutor
      )
    ),
    detailPage("akun/ubah", "Ubah Kontak", () =>
      import("@/features/akun/screens/ubah-kontak").then(
        (m) => m.UbahKontakTutor
      )
    ),
    detailPage("akun/ketersediaan", "Ubah Ketersediaan", () =>
      import("@/features/akun/screens/ubah-ketersediaan").then(
        (m) => m.UbahKetersediaan
      )
    ),
    detailPage("penawaran", "Penawaran Mengajar", () =>
      import("@/features/penawaran/screens/penawaran-tutor").then(
        (m) => m.PenawaranTutor
      )
    ),
    detailPage("penawaran/:offerId", "Detail Penawaran", () =>
      import("@/features/penawaran/screens/detail-penawaran-tutor").then(
        (m) => m.DetailPenawaranTutor
      )
    ),
    detailPage("penawaran/:offerId/tolak", "Tolak Penawaran", () =>
      import("@/features/penawaran/screens/tolak-penawaran-tutor").then(
        (m) => m.TolakPenawaranTutor
      )
    ),
    detailPage("notifikasi", "Notifikasi", () =>
      import("@/features/notifikasi/screens/notifikasi-tutor").then(
        (m) => m.NotifikasiTutor
      )
    ),
    detailPage("jadwal/pengajuan/:requestId", "Pengajuan Perubahan", () =>
      import("@/features/jadwal/screens/detail-pengajuan").then(
        (m) => m.DetailPengajuanTutor
      )
    ),
    detailPage("jadwal/:sessionId", "Detail Jadwal", () =>
      import("@/features/jadwal/screens/detail-jadwal-tutor").then(
        (m) => m.DetailJadwalTutor
      )
    ),
    detailPage("jadwal/:sessionId/ubah", "Ajukan Perubahan", () =>
      import("@/features/jadwal/screens/ajukan-perubahan-tutor").then(
        (m) => m.AjukanPerubahanTutor
      )
    ),
    detailPage("presensi/status", "Status Presensi", () =>
      import("@/features/presensi/screens/status-presensi").then(
        (m) => m.StatusPresensi
      )
    ),
    detailPage("presensi/status/:sessionId", "Detail Presensi", () =>
      import("@/features/presensi/screens/detail-presensi").then(
        (m) => m.DetailPresensi
      )
    ),
    detailPage("presensi/status/:sessionId/koreksi", "Ajukan Koreksi", () =>
      import("@/features/presensi/screens/ajukan-koreksi").then(
        (m) => m.AjukanKoreksi
      )
    ),
    detailPage("presensi/:sessionId", "Isi Presensi", () =>
      import("@/features/presensi/screens/isi-presensi").then(
        (m) => m.IsiPresensi
      )
    ),
  ],
}
