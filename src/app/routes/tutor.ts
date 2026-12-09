import { detailPage, lazyScreen, type RoleRoutes } from "./route-helpers"

export const tutorRoutes: RoleRoutes = {
  tabs: {
    jadwal: lazyScreen(() => import("@/pages/jadwal/jadwal-tutor")),
    presensi: lazyScreen(() => import("@/pages/presensi/presensi")),
    riwayat: lazyScreen(() => import("@/pages/presensi/riwayat-tutor")),
    akun: lazyScreen(() => import("@/pages/akun/akun-tutor")),
  },
  routes: [
    detailPage("honor", "Honor", () => import("@/pages/tagihan/honor-tutor")),
    detailPage(
      "honor/:month",
      "Rincian Honor",
      () => import("@/pages/tagihan/rincian-honor-tutor")
    ),
    detailPage(
      "akun/ubah",
      "Ubah Kontak",
      () => import("@/pages/akun/ubah-kontak-tutor")
    ),
    detailPage(
      "akun/ketersediaan",
      "Ubah Ketersediaan",
      () => import("@/pages/akun/ubah-ketersediaan")
    ),
    detailPage(
      "penawaran",
      "Penawaran Mengajar",
      () => import("@/pages/penawaran/penawaran-tutor")
    ),
    detailPage(
      "penawaran/:offerId",
      "Detail Penawaran",
      () => import("@/pages/penawaran/detail-penawaran-tutor")
    ),
    detailPage(
      "penawaran/:offerId/tolak",
      "Tolak Penawaran",
      () => import("@/pages/penawaran/tolak-penawaran-tutor")
    ),
    detailPage(
      "notifikasi",
      "Notifikasi",
      () => import("@/pages/notifikasi/notifikasi-tutor")
    ),
    detailPage(
      "jadwal/pengajuan/:requestId",
      "Pengajuan Perubahan",
      () => import("@/pages/jadwal/detail-pengajuan-tutor")
    ),
    detailPage(
      "jadwal/:sessionId",
      "Detail Jadwal",
      () => import("@/pages/jadwal/detail-jadwal-tutor")
    ),
    detailPage(
      "jadwal/:sessionId/ubah",
      "Ajukan Perubahan",
      () => import("@/pages/jadwal/ajukan-perubahan-tutor")
    ),
    detailPage(
      "presensi/status",
      "Status Presensi",
      () => import("@/pages/presensi/status-presensi")
    ),
    detailPage(
      "presensi/status/:sessionId",
      "Detail Presensi",
      () => import("@/pages/presensi/detail-presensi")
    ),
    detailPage(
      "presensi/status/:sessionId/koreksi",
      "Ajukan Koreksi",
      () => import("@/pages/presensi/ajukan-koreksi")
    ),
    detailPage(
      "presensi/:sessionId",
      "Isi Presensi",
      () => import("@/pages/presensi/isi-presensi")
    ),
  ],
}
