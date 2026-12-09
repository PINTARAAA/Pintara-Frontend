import { detailPage, lazyScreen, type RoleRoutes } from "./route-helpers"

export const waliRoutes: RoleRoutes = {
  tabs: {
    jadwal: lazyScreen(() => import("@/pages/jadwal/jadwal-les")),
    absensi: lazyScreen(() => import("@/pages/absensi/validasi-absensi")),
    tagihan: lazyScreen(() => import("@/pages/tagihan/tagihan")),
    akun: lazyScreen(() => import("@/pages/akun/akun-wali")),
  },
  routes: [
    detailPage(
      "akun/ubah",
      "Ubah Kontak",
      () => import("@/pages/akun/ubah-kontak-wali")
    ),
    detailPage(
      "notifikasi",
      "Notifikasi",
      () => import("@/pages/notifikasi/notifikasi-wali")
    ),
    detailPage(
      "riwayat",
      "Riwayat Les",
      () => import("@/pages/absensi/riwayat-les")
    ),
    detailPage(
      "riwayat/:sessionId",
      "Detail Sesi",
      () => import("@/pages/absensi/detail-riwayat")
    ),
    detailPage(
      "tagihan/:billId",
      "Detail Tagihan",
      () => import("@/pages/tagihan/detail-tagihan")
    ),
    detailPage(
      "tagihan/:billId/bayar",
      "Pembayaran",
      () => import("@/pages/tagihan/bayar-tagihan")
    ),
    detailPage(
      "tagihan/pembayaran/:trxId",
      "Detail Pembayaran",
      () => import("@/pages/tagihan/detail-pembayaran")
    ),
    detailPage(
      "pembayaran/selesai",
      "Pembayaran",
      () => import("@/pages/tagihan/pembayaran-selesai")
    ),
    detailPage(
      "absensi/:sessionId",
      "Detail Sesi",
      () => import("@/pages/absensi/detail-sesi")
    ),
    detailPage(
      "absensi/:sessionId/keberatan",
      "Ajukan Keberatan",
      () => import("@/pages/absensi/ajukan-keberatan")
    ),
    detailPage(
      "absensi/:sessionId/ulasan",
      "Beri Ulasan",
      () => import("@/pages/absensi/beri-ulasan")
    ),
    detailPage(
      "jadwal/berhenti/:requestId",
      "Pengajuan Berhenti / Cuti",
      () => import("@/pages/jadwal/detail-berhenti")
    ),
    detailPage(
      "jadwal/pengajuan/:requestId",
      "Pengajuan Perubahan",
      () => import("@/pages/jadwal/detail-pengajuan")
    ),
    detailPage(
      "jadwal/:routineId",
      "Detail Jadwal",
      () => import("@/pages/jadwal/detail-jadwal")
    ),
    detailPage(
      "jadwal/:routineId/ubah",
      "Ajukan Perubahan",
      () => import("@/pages/jadwal/ajukan-perubahan")
    ),
    detailPage(
      "jadwal/:routineId/berhenti",
      "Berhenti / Cuti Les",
      () => import("@/pages/jadwal/ajukan-berhenti")
    ),
    detailPage(
      "pendaftaran",
      "Daftar Siswa Baru",
      () => import("@/pages/pendaftaran/pendaftaran-siswa")
    ),
    detailPage(
      "pendaftaran/status",
      "Status Pendaftaran",
      () => import("@/pages/pendaftaran/status-pendaftaran")
    ),
  ],
}
