import type { RouteObject } from "react-router"

import {
  detailPage,
  lazyScreen,
  page,
  placeholderDetail,
  type RoleRoutes,
} from "./route-helpers"

const konsultasi: RouteObject[] = [
  page("konsultasi", "Konsultasi", () =>
    import("@/pages/konsultasi/daftar-konsultasi").then((m) => m.default)
  ),
  detailPage("konsultasi/:consultationId", "Detail Konsultasi", () =>
    import("@/pages/konsultasi/detail-konsultasi").then((m) => m.default)
  ),
]

const pendaftaran: RouteObject[] = [
  detailPage("pendaftaran/:registrationId", "Detail Pendaftaran", () =>
    import("@/pages/verifikasi/detail-pendaftaran").then((m) => m.default)
  ),
  detailPage("pendaftaran/:registrationId/tolak", "Tolak Pendaftaran", () =>
    import("@/pages/verifikasi/tolak-pendaftaran").then((m) => m.default)
  ),
  detailPage("pendaftaran/:registrationId/ubah", "Perbaiki Data", () =>
    import("@/pages/verifikasi/perbaiki-pendaftaran").then((m) => m.default)
  ),
]

const les: RouteObject[] = [
  page("les/pencocokan", "Pencocokan", () =>
    import("@/pages/pencocokan/pencocokan-pengelola").then((m) => m.default)
  ),
  page("les/penawaran", "Penawaran", () =>
    import("@/pages/penawaran/penawaran-pengelola").then((m) => m.default)
  ),
  page("les/jadwal", "Jadwal Aktif", () =>
    import("@/pages/jadwal-les/jadwal-aktif").then((m) => m.default)
  ),
  page("les/jadwal/pengajuan", "Pengajuan Perubahan", () =>
    import("@/pages/jadwal-les/pengajuan-perubahan").then((m) => m.default)
  ),
  page("les/jadwal/perlu-dijadwalkan", "Perlu Dijadwalkan", () =>
    import("@/pages/jadwal-les/perlu-dijadwalkan").then((m) => m.default)
  ),
  detailPage("les/pencocokan/:registrationId", "Cocokkan Tutor", () =>
    import("@/pages/pencocokan/cocokkan-tutor").then((m) => m.default)
  ),
  detailPage(
    "les/pencocokan/:registrationId/usulan-jadwal",
    "Usulkan Jadwal Lain",
    () => import("@/pages/pencocokan/usulkan-jadwal").then((m) => m.default)
  ),
  detailPage("les/penawaran/:registrationId/buat", "Buat Penawaran", () =>
    import("@/pages/penawaran/buat-penawaran").then((m) => m.default)
  ),
  detailPage("les/penawaran/:offerId", "Detail Penawaran", () =>
    import("@/pages/penawaran/detail-penawaran").then((m) => m.default)
  ),
  detailPage("les/penawaran/:offerId/ditolak", "Catat Penolakan", () =>
    import("@/pages/penawaran/catat-penolakan").then((m) => m.default)
  ),
  detailPage("les/jadwal/atur/:offerId", "Atur Jadwal Les", () =>
    import("@/pages/jadwal-les/atur-jadwal").then((m) => m.default)
  ),
  detailPage("les/jadwal/:pairId/ubah", "Atur Jadwal Les", () =>
    import("@/pages/jadwal-les/atur-jadwal").then((m) => m.default)
  ),
  detailPage("les/jadwal/pengajuan/:requestId", "Pengajuan Perubahan", () =>
    import("@/pages/jadwal-les/tinjau-pengajuan").then((m) => m.default)
  ),
  detailPage("pengajuan-berhenti/:requestId", "Pengajuan Berhenti / Cuti", () =>
    import("@/pages/jadwal-les/tinjau-berhenti").then((m) => m.default)
  ),
]

const presensi: RouteObject[] = [
  detailPage("presensi", "Verifikasi Presensi", () =>
    import("@/pages/presensi/verifikasi-presensi").then((m) => m.default)
  ),
  detailPage("presensi/keberatan/:sessionId", "Tinjau Keberatan", () =>
    import("@/pages/presensi/tinjau-keberatan").then((m) => m.default)
  ),
  detailPage("koreksi-presensi/:correctionId", "Tinjau Koreksi", () =>
    import("@/pages/presensi/tinjau-koreksi").then((m) => m.default)
  ),
]

const keuangan: RouteObject[] = [
  detailPage("keuangan/honor/:month/:tutorId", "Rincian Honor", () =>
    import("@/pages/tagihan/rincian-honor").then((m) => m.default)
  ),
  detailPage("keuangan/honor/:month/:tutorId/bayar", "Catat Pembayaran", () =>
    import("@/pages/tagihan/catat-pembayaran-honor").then((m) => m.default)
  ),
  detailPage("laporan-keuangan", "Laporan Keuangan", () =>
    import("@/pages/tagihan/laporan-keuangan").then((m) => m.default)
  ),
  detailPage("laporan-keuangan/tarif", "Tarif per Sesi", () =>
    import("@/pages/tagihan/tarif-sesi").then((m) => m.default)
  ),
  detailPage("laporan-keuangan/tagihan", "Tagihan Siswa", () =>
    import("@/pages/tagihan/tagihan-siswa").then((m) => m.default)
  ),
  detailPage("laporan-keuangan/tagihan/:billId", "Rincian Tagihan", () =>
    import("@/pages/tagihan/rincian-tagihan-siswa").then((m) => m.default)
  ),
  detailPage("laporan-keuangan/tagihan/:billId/bayar", "Catat Pembayaran", () =>
    import("@/pages/tagihan/catat-pembayaran-tagihan").then((m) => m.default)
  ),
]

const dataMaster: RouteObject[] = [
  detailPage("tutor", "Data Tutor", () =>
    import("@/pages/data-master/data-tutor").then((m) => m.default)
  ),
  detailPage("tutor/tambah", "Tambah Tutor", () =>
    import("@/pages/data-master/form-tutor").then((m) => m.default)
  ),
  detailPage("tutor/:tutorId", "Profil Tutor", () =>
    import("@/pages/data-master/profil-tutor").then((m) => m.default)
  ),
  detailPage("tutor/:tutorId/ubah", "Ubah Profil Tutor", () =>
    import("@/pages/data-master/form-tutor").then((m) => m.default)
  ),
  detailPage("siswa", "Data Siswa", () =>
    import("@/pages/data-master/data-siswa").then((m) => m.default)
  ),
  detailPage("siswa/:studentId", "Profil Siswa", () =>
    import("@/pages/data-master/profil-siswa").then((m) => m.default)
  ),
]

const manajemenAkun: RouteObject[] = [
  detailPage("akun", "Manajemen Akun", () =>
    import("@/pages/manajemen-akun/manajemen-akun").then((m) => m.default)
  ),
  detailPage("akun/tambah", "Tambah Akun", () =>
    import("@/pages/manajemen-akun/form-akun").then((m) => m.default)
  ),
  detailPage("akun/:accountId", "Detail Akun", () =>
    import("@/pages/manajemen-akun/detail-akun").then((m) => m.default)
  ),
  detailPage("akun/:accountId/ubah", "Ubah Data Akun", () =>
    import("@/pages/manajemen-akun/form-akun").then((m) => m.default)
  ),
]

const lainnya: RouteObject[] = [
  detailPage("riwayat", "Rekap & Riwayat Les", () =>
    import("@/pages/rekap-les/rekap-les").then((m) => m.default)
  ),
  detailPage("pengaturan-notifikasi", "Pengaturan Notifikasi", () =>
    import("@/pages/pengaturan-notifikasi/pengaturan-notifikasi").then(
      (m) => m.default
    )
  ),
  detailPage("pengaturan-notifikasi/:settingId", "Ubah Notifikasi", () =>
    import("@/pages/pengaturan-notifikasi/ubah-notifikasi").then(
      (m) => m.default
    )
  ),
  detailPage("riwayat-notifikasi", "Riwayat Notifikasi", () =>
    import("@/pages/riwayat-notifikasi/riwayat-notifikasi").then(
      (m) => m.default
    )
  ),
  detailPage("riwayat-notifikasi/:logId", "Detail Notifikasi", () =>
    import("@/pages/riwayat-notifikasi/detail-notifikasi").then(
      (m) => m.default
    )
  ),
  detailPage("notifikasi", "Notifikasi", () =>
    import("@/pages/notifikasi/notifikasi-pengelola").then((m) => m.default)
  ),
  {
    path: "siswa/:studentId/ubah",
    handle: { title: "Ubah Profil Siswa", hideBottomNav: true },
    lazy: placeholderDetail,
  },
]

export const pengelolaRoutes: RoleRoutes = {
  tabs: {
    pendaftaran: lazyScreen(() =>
      import("@/pages/verifikasi/verifikasi-pendaftaran").then((m) => m.default)
    ),
    les: lazyScreen(() =>
      import("@/pages/les/les-redirect").then((m) => m.default)
    ),
    keuangan: lazyScreen(() =>
      import("@/pages/tagihan/keuangan-pengelola").then((m) => m.default)
    ),
    lainnya: lazyScreen(() =>
      import("@/pages/akun/lainnya-pengelola").then((m) => m.default)
    ),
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
