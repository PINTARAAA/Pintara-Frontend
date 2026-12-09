import { detailPage, lazyScreen, type RoleRoutes } from "./route-helpers"

export const tutorRoutes: RoleRoutes = {
  tabs: {
    jadwal: lazyScreen(() =>
      import("@/pages/jadwal/jadwal-tutor").then((m) => m.default)
    ),
    presensi: lazyScreen(() =>
      import("@/pages/presensi/presensi").then((m) => m.default)
    ),
    riwayat: lazyScreen(() =>
      import("@/pages/presensi/riwayat-tutor").then((m) => m.default)
    ),
    akun: lazyScreen(() =>
      import("@/pages/akun/akun-tutor").then((m) => m.default)
    ),
  },
  routes: [
    detailPage("honor", "Honor", () =>
      import("@/pages/tagihan/honor-tutor").then((m) => m.default)
    ),
    detailPage("honor/:month", "Rincian Honor", () =>
      import("@/pages/tagihan/rincian-honor-tutor").then((m) => m.default)
    ),
    detailPage("akun/ubah", "Ubah Kontak", () =>
      import("@/pages/akun/ubah-kontak-tutor").then((m) => m.default)
    ),
    detailPage("akun/ketersediaan", "Ubah Ketersediaan", () =>
      import("@/pages/akun/ubah-ketersediaan").then((m) => m.default)
    ),
    detailPage("penawaran", "Penawaran Mengajar", () =>
      import("@/pages/penawaran/penawaran-tutor").then((m) => m.default)
    ),
    detailPage("penawaran/:offerId", "Detail Penawaran", () =>
      import("@/pages/penawaran/detail-penawaran-tutor").then((m) => m.default)
    ),
    detailPage("penawaran/:offerId/tolak", "Tolak Penawaran", () =>
      import("@/pages/penawaran/tolak-penawaran-tutor").then((m) => m.default)
    ),
    detailPage("notifikasi", "Notifikasi", () =>
      import("@/pages/notifikasi/notifikasi-tutor").then((m) => m.default)
    ),
    detailPage("jadwal/pengajuan/:requestId", "Pengajuan Perubahan", () =>
      import("@/pages/jadwal/detail-pengajuan-tutor").then((m) => m.default)
    ),
    detailPage("jadwal/:sessionId", "Detail Jadwal", () =>
      import("@/pages/jadwal/detail-jadwal-tutor").then((m) => m.default)
    ),
    detailPage("jadwal/:sessionId/ubah", "Ajukan Perubahan", () =>
      import("@/pages/jadwal/ajukan-perubahan-tutor").then((m) => m.default)
    ),
    detailPage("presensi/status", "Status Presensi", () =>
      import("@/pages/presensi/status-presensi").then((m) => m.default)
    ),
    detailPage("presensi/status/:sessionId", "Detail Presensi", () =>
      import("@/pages/presensi/detail-presensi").then((m) => m.default)
    ),
    detailPage("presensi/status/:sessionId/koreksi", "Ajukan Koreksi", () =>
      import("@/pages/presensi/ajukan-koreksi").then((m) => m.default)
    ),
    detailPage("presensi/:sessionId", "Isi Presensi", () =>
      import("@/pages/presensi/isi-presensi").then((m) => m.default)
    ),
  ],
}
