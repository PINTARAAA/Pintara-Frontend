import { detailPage, lazyScreen, type RoleRoutes } from "./route-helpers"

export const waliRoutes: RoleRoutes = {
  tabs: {
    jadwal: lazyScreen(() =>
      import("@/pages/jadwal/jadwal-les").then((m) => m.default)
    ),
    absensi: lazyScreen(() =>
      import("@/pages/absensi/validasi-absensi").then((m) => m.default)
    ),
    tagihan: lazyScreen(() =>
      import("@/pages/tagihan/tagihan").then((m) => m.default)
    ),
    akun: lazyScreen(() =>
      import("@/pages/akun/akun-wali").then((m) => m.default)
    ),
  },
  routes: [
    detailPage("akun/ubah", "Ubah Kontak", () =>
      import("@/pages/akun/ubah-kontak-wali").then((m) => m.default)
    ),
    detailPage("notifikasi", "Notifikasi", () =>
      import("@/pages/notifikasi/notifikasi-wali").then((m) => m.default)
    ),
    detailPage("riwayat", "Riwayat Les", () =>
      import("@/pages/absensi/riwayat-les").then((m) => m.default)
    ),
    detailPage("riwayat/:sessionId", "Detail Sesi", () =>
      import("@/pages/absensi/detail-riwayat").then((m) => m.default)
    ),
    detailPage("tagihan/:billId", "Detail Tagihan", () =>
      import("@/pages/tagihan/detail-tagihan").then((m) => m.default)
    ),
    detailPage("tagihan/:billId/bayar", "Pembayaran", () =>
      import("@/pages/tagihan/bayar-tagihan").then((m) => m.default)
    ),
    detailPage("tagihan/pembayaran/:trxId", "Detail Pembayaran", () =>
      import("@/pages/tagihan/detail-pembayaran").then((m) => m.default)
    ),
    detailPage("pembayaran/selesai", "Pembayaran", () =>
      import("@/pages/tagihan/pembayaran-selesai").then((m) => m.default)
    ),
    detailPage("absensi/:sessionId", "Detail Sesi", () =>
      import("@/pages/absensi/detail-sesi").then((m) => m.default)
    ),
    detailPage("absensi/:sessionId/keberatan", "Ajukan Keberatan", () =>
      import("@/pages/absensi/ajukan-keberatan").then((m) => m.default)
    ),
    detailPage("absensi/:sessionId/ulasan", "Beri Ulasan", () =>
      import("@/pages/absensi/beri-ulasan").then((m) => m.default)
    ),
    detailPage("jadwal/berhenti/:requestId", "Pengajuan Berhenti / Cuti", () =>
      import("@/pages/jadwal/detail-berhenti").then((m) => m.default)
    ),
    detailPage("jadwal/pengajuan/:requestId", "Pengajuan Perubahan", () =>
      import("@/pages/jadwal/detail-pengajuan").then((m) => m.default)
    ),
    detailPage("jadwal/:routineId", "Detail Jadwal", () =>
      import("@/pages/jadwal/detail-jadwal").then((m) => m.default)
    ),
    detailPage("jadwal/:routineId/ubah", "Ajukan Perubahan", () =>
      import("@/pages/jadwal/ajukan-perubahan").then((m) => m.default)
    ),
    detailPage("jadwal/:routineId/berhenti", "Berhenti / Cuti Les", () =>
      import("@/pages/jadwal/ajukan-berhenti").then((m) => m.default)
    ),
    detailPage("pendaftaran", "Daftar Siswa Baru", () =>
      import("@/pages/pendaftaran/pendaftaran-siswa").then((m) => m.default)
    ),
    detailPage("pendaftaran/status", "Status Pendaftaran", () =>
      import("@/pages/pendaftaran/status-pendaftaran").then((m) => m.default)
    ),
  ],
}
