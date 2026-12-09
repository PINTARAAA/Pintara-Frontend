import type { RouteObject } from "react-router"

import {
  detailPage,
  lazyScreen,
  page,
  placeholderDetail,
  type RoleRoutes,
} from "./route-helpers"

const konsultasi: RouteObject[] = [
  page(
    "konsultasi",
    "Konsultasi",
    () => import("@/pages/konsultasi/daftar-konsultasi")
  ),
  detailPage(
    "konsultasi/:consultationId",
    "Detail Konsultasi",
    () => import("@/pages/konsultasi/detail-konsultasi")
  ),
]

const pendaftaran: RouteObject[] = [
  detailPage(
    "pendaftaran/:registrationId",
    "Detail Pendaftaran",
    () => import("@/pages/verifikasi/detail-pendaftaran")
  ),
  detailPage(
    "pendaftaran/:registrationId/tolak",
    "Tolak Pendaftaran",
    () => import("@/pages/verifikasi/tolak-pendaftaran")
  ),
  detailPage(
    "pendaftaran/:registrationId/ubah",
    "Perbaiki Data",
    () => import("@/pages/verifikasi/perbaiki-pendaftaran")
  ),
]

const les: RouteObject[] = [
  page(
    "les/pencocokan",
    "Pencocokan",
    () => import("@/pages/pencocokan/pencocokan-pengelola")
  ),
  page(
    "les/penawaran",
    "Penawaran",
    () => import("@/pages/penawaran/penawaran-pengelola")
  ),
  page(
    "les/jadwal",
    "Jadwal Aktif",
    () => import("@/pages/jadwal-les/jadwal-aktif")
  ),
  page(
    "les/jadwal/pengajuan",
    "Pengajuan Perubahan",
    () => import("@/pages/jadwal-les/pengajuan-perubahan")
  ),
  page(
    "les/jadwal/perlu-dijadwalkan",
    "Perlu Dijadwalkan",
    () => import("@/pages/jadwal-les/perlu-dijadwalkan")
  ),
  detailPage(
    "les/pencocokan/:registrationId",
    "Cocokkan Tutor",
    () => import("@/pages/pencocokan/cocokkan-tutor")
  ),
  detailPage(
    "les/pencocokan/:registrationId/usulan-jadwal",
    "Usulkan Jadwal Lain",
    () => import("@/pages/pencocokan/usulkan-jadwal")
  ),
  detailPage(
    "les/penawaran/:registrationId/buat",
    "Buat Penawaran",
    () => import("@/pages/penawaran/buat-penawaran")
  ),
  detailPage(
    "les/penawaran/:offerId",
    "Detail Penawaran",
    () => import("@/pages/penawaran/detail-penawaran")
  ),
  detailPage(
    "les/penawaran/:offerId/ditolak",
    "Catat Penolakan",
    () => import("@/pages/penawaran/catat-penolakan")
  ),
  detailPage(
    "les/jadwal/atur/:offerId",
    "Atur Jadwal Les",
    () => import("@/pages/jadwal-les/atur-jadwal")
  ),
  detailPage(
    "les/jadwal/:pairId/ubah",
    "Atur Jadwal Les",
    () => import("@/pages/jadwal-les/atur-jadwal")
  ),
  detailPage(
    "les/jadwal/pengajuan/:requestId",
    "Pengajuan Perubahan",
    () => import("@/pages/jadwal-les/tinjau-pengajuan")
  ),
  detailPage(
    "pengajuan-berhenti/:requestId",
    "Pengajuan Berhenti / Cuti",
    () => import("@/pages/jadwal-les/tinjau-berhenti")
  ),
]

const presensi: RouteObject[] = [
  detailPage(
    "presensi",
    "Verifikasi Presensi",
    () => import("@/pages/presensi/verifikasi-presensi")
  ),
  detailPage(
    "presensi/keberatan/:sessionId",
    "Tinjau Keberatan",
    () => import("@/pages/presensi/tinjau-keberatan")
  ),
  detailPage(
    "koreksi-presensi/:correctionId",
    "Tinjau Koreksi",
    () => import("@/pages/presensi/tinjau-koreksi")
  ),
]

const keuangan: RouteObject[] = [
  detailPage(
    "keuangan/honor/:month/:tutorId",
    "Rincian Honor",
    () => import("@/pages/tagihan/rincian-honor")
  ),
  detailPage(
    "keuangan/honor/:month/:tutorId/bayar",
    "Catat Pembayaran",
    () => import("@/pages/tagihan/catat-pembayaran-honor")
  ),
  detailPage(
    "laporan-keuangan",
    "Laporan Keuangan",
    () => import("@/pages/tagihan/laporan-keuangan")
  ),
  detailPage(
    "laporan-keuangan/tarif",
    "Tarif per Sesi",
    () => import("@/pages/tagihan/tarif-sesi")
  ),
  detailPage(
    "laporan-keuangan/tagihan",
    "Tagihan Siswa",
    () => import("@/pages/tagihan/tagihan-siswa")
  ),
  detailPage(
    "laporan-keuangan/tagihan/:billId",
    "Rincian Tagihan",
    () => import("@/pages/tagihan/rincian-tagihan-siswa")
  ),
  detailPage(
    "laporan-keuangan/tagihan/:billId/bayar",
    "Catat Pembayaran",
    () => import("@/pages/tagihan/catat-pembayaran-tagihan")
  ),
]

const dataMaster: RouteObject[] = [
  detailPage(
    "tutor",
    "Data Tutor",
    () => import("@/pages/data-master/data-tutor")
  ),
  detailPage(
    "tutor/tambah",
    "Tambah Tutor",
    () => import("@/pages/data-master/form-tutor")
  ),
  detailPage(
    "tutor/:tutorId",
    "Profil Tutor",
    () => import("@/pages/data-master/profil-tutor")
  ),
  detailPage(
    "tutor/:tutorId/ubah",
    "Ubah Profil Tutor",
    () => import("@/pages/data-master/form-tutor")
  ),
  detailPage(
    "siswa",
    "Data Siswa",
    () => import("@/pages/data-master/data-siswa")
  ),
  detailPage(
    "siswa/:studentId",
    "Profil Siswa",
    () => import("@/pages/data-master/profil-siswa")
  ),
]

const manajemenAkun: RouteObject[] = [
  detailPage(
    "akun",
    "Manajemen Akun",
    () => import("@/pages/manajemen-akun/manajemen-akun")
  ),
  detailPage(
    "akun/tambah",
    "Tambah Akun",
    () => import("@/pages/manajemen-akun/form-akun")
  ),
  detailPage(
    "akun/:accountId",
    "Detail Akun",
    () => import("@/pages/manajemen-akun/detail-akun")
  ),
  detailPage(
    "akun/:accountId/ubah",
    "Ubah Data Akun",
    () => import("@/pages/manajemen-akun/form-akun")
  ),
]

const lainnya: RouteObject[] = [
  detailPage(
    "riwayat",
    "Rekap & Riwayat Les",
    () => import("@/pages/rekap-les/rekap-les")
  ),
  detailPage(
    "pengaturan-notifikasi",
    "Pengaturan Notifikasi",
    () => import("@/pages/pengaturan-notifikasi/pengaturan-notifikasi")
  ),
  detailPage(
    "pengaturan-notifikasi/:settingId",
    "Ubah Notifikasi",
    () => import("@/pages/pengaturan-notifikasi/ubah-notifikasi")
  ),
  detailPage(
    "riwayat-notifikasi",
    "Riwayat Notifikasi",
    () => import("@/pages/riwayat-notifikasi/riwayat-notifikasi")
  ),
  detailPage(
    "riwayat-notifikasi/:logId",
    "Detail Notifikasi",
    () => import("@/pages/riwayat-notifikasi/detail-notifikasi")
  ),
  detailPage(
    "notifikasi",
    "Notifikasi",
    () => import("@/pages/notifikasi/notifikasi-pengelola")
  ),
  {
    path: "siswa/:studentId/ubah",
    handle: { title: "Ubah Profil Siswa", hideBottomNav: true },
    lazy: placeholderDetail,
  },
]

export const pengelolaRoutes: RoleRoutes = {
  tabs: {
    pendaftaran: lazyScreen(
      () => import("@/pages/verifikasi/verifikasi-pendaftaran")
    ),
    les: lazyScreen(() => import("@/pages/les/les-redirect")),
    keuangan: lazyScreen(() => import("@/pages/tagihan/keuangan-pengelola")),
    lainnya: lazyScreen(() => import("@/pages/akun/lainnya-pengelola")),
  },
  routes: [
    ...konsultasi,
    ...pendaftaran,
    ...les,
    ...presensi,
    ...keuangan,
    ...dataMaster,
    ...manajemenAkun,
    ...lainnya,
  ],
}
