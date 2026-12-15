import { redirect, type RouteObject } from "react-router"

import { detailPage, lazyScreen, page, type RoleRoutes } from "./route-helpers"

const konsultasi: RouteObject[] = [
  page("konsultasi", "Konsultasi", () =>
    import("@/features/konsultasi/screens/daftar-konsultasi").then(
      (m) => m.DaftarKonsultasi
    )
  ),
  detailPage("konsultasi/:consultationId", "Detail Konsultasi", () =>
    import("@/features/konsultasi/screens/detail-konsultasi").then(
      (m) => m.DetailKonsultasi
    )
  ),
]

const pendaftaran: RouteObject[] = [
  detailPage("pendaftaran/:registrationId", "Detail Pendaftaran", () =>
    import("@/features/verifikasi/screens/detail-pendaftaran").then(
      (m) => m.DetailPendaftaran
    )
  ),
  detailPage("pendaftaran/:registrationId/tolak", "Tolak Pendaftaran", () =>
    import("@/features/verifikasi/screens/tolak-pendaftaran").then(
      (m) => m.TolakPendaftaran
    )
  ),
  detailPage("pendaftaran/:registrationId/ubah", "Perbaiki Data", () =>
    import("@/features/verifikasi/screens/perbaiki-pendaftaran").then(
      (m) => m.PerbaikiPendaftaran
    )
  ),
]

const les: RouteObject[] = [
  page("les/pencocokan", "Pencocokan", () =>
    import("@/features/pencocokan/screens/pencocokan-pengelola").then(
      (m) => m.PencocokanPengelola
    )
  ),
  page("les/penawaran", "Penawaran", () =>
    import("@/features/penawaran/screens/penawaran-pengelola").then(
      (m) => m.PenawaranPengelola
    )
  ),
  page("les/jadwal", "Jadwal Aktif", () =>
    import("@/features/jadwal-les/screens/jadwal-aktif").then(
      (m) => m.JadwalAktif
    )
  ),
  page("les/jadwal/pengajuan", "Pengajuan Perubahan", () =>
    import("@/features/jadwal-les/screens/pengajuan-perubahan").then(
      (m) => m.PengajuanPerubahan
    )
  ),
  page("les/jadwal/perlu-dijadwalkan", "Perlu Dijadwalkan", () =>
    import("@/features/jadwal-les/screens/perlu-dijadwalkan").then(
      (m) => m.PerluDijadwalkan
    )
  ),
  detailPage("les/pencocokan/:registrationId", "Cocokkan Tutor", () =>
    import("@/features/pencocokan/screens/cocokkan-tutor").then(
      (m) => m.CocokkanTutor
    )
  ),
  detailPage(
    "les/pencocokan/:registrationId/usulan-jadwal",
    "Usulkan Jadwal Lain",
    () =>
      import("@/features/pencocokan/screens/usulkan-jadwal").then(
        (m) => m.UsulkanJadwal
      )
  ),
  detailPage("les/penawaran/:registrationId/buat", "Buat Penawaran", () =>
    import("@/features/penawaran/screens/buat-penawaran").then(
      (m) => m.BuatPenawaran
    )
  ),
  detailPage("les/penawaran/:offerId", "Detail Penawaran", () =>
    import("@/features/penawaran/screens/detail-penawaran").then(
      (m) => m.DetailPenawaran
    )
  ),
  detailPage("les/penawaran/:offerId/ditolak", "Catat Penolakan", () =>
    import("@/features/penawaran/screens/catat-penolakan").then(
      (m) => m.CatatPenolakan
    )
  ),
  detailPage("les/jadwal/atur/:offerId", "Atur Jadwal Les", () =>
    import("@/features/jadwal-les/screens/atur-jadwal").then(
      (m) => m.AturJadwal
    )
  ),
  detailPage("les/jadwal/:pairId/ubah", "Atur Jadwal Les", () =>
    import("@/features/jadwal-les/screens/atur-jadwal").then(
      (m) => m.AturJadwal
    )
  ),
  detailPage("les/jadwal/pengajuan/:requestId", "Pengajuan Perubahan", () =>
    import("@/features/jadwal-les/screens/tinjau-pengajuan").then(
      (m) => m.TinjauPengajuan
    )
  ),
  detailPage("pengajuan-berhenti/:requestId", "Pengajuan Berhenti / Cuti", () =>
    import("@/features/jadwal-les/screens/tinjau-berhenti").then(
      (m) => m.TinjauBerhenti
    )
  ),
]

const presensi: RouteObject[] = [
  detailPage("presensi", "Verifikasi Presensi", () =>
    import("@/features/presensi/screens/verifikasi-presensi").then(
      (m) => m.VerifikasiPresensi
    )
  ),
  detailPage("presensi/keberatan/:sessionId", "Tinjau Keberatan", () =>
    import("@/features/presensi/screens/tinjau-keberatan").then(
      (m) => m.TinjauKeberatan
    )
  ),
  detailPage("koreksi-presensi/:correctionId", "Tinjau Koreksi", () =>
    import("@/features/presensi/screens/tinjau-koreksi").then(
      (m) => m.TinjauKoreksi
    )
  ),
]

const keuangan: RouteObject[] = [
  detailPage("keuangan/honor/:month/:tutorId", "Rincian Honor", () =>
    import("@/features/keuangan/screens/rincian-honor").then(
      (m) => m.RincianHonor
    )
  ),
  detailPage("keuangan/honor/:month/:tutorId/bayar", "Catat Pembayaran", () =>
    import("@/features/keuangan/screens/catat-pembayaran-honor").then(
      (m) => m.CatatPembayaranHonor
    )
  ),
  detailPage("laporan-keuangan", "Laporan Keuangan", () =>
    import("@/features/keuangan/screens/laporan-keuangan").then(
      (m) => m.LaporanKeuangan
    )
  ),
  detailPage("mapel", "Mata Pelajaran", () =>
    import("@/features/master-data/screens/kelola-mapel").then(
      (m) => m.KelolaMapel
    )
  ),
  detailPage("mapel/tambah", "Tambah Mata Pelajaran", () =>
    import("@/features/master-data/screens/form-mapel").then((m) => m.FormMapel)
  ),
  detailPage("mapel/:subjectId", "Ubah Mata Pelajaran", () =>
    import("@/features/master-data/screens/form-mapel").then((m) => m.FormMapel)
  ),
  detailPage("laporan-keuangan/jenis-sesi", "Jenis Sesi", () =>
    import("@/features/keuangan/screens/jenis-sesi").then((m) => m.JenisSesi)
  ),
  detailPage("laporan-keuangan/jenis-sesi/tambah", "Tambah Jenis Sesi", () =>
    import("@/features/keuangan/screens/form-jenis-sesi").then(
      (m) => m.FormJenisSesi
    )
  ),
  detailPage(
    "laporan-keuangan/jenis-sesi/:sessionTypeId",
    "Ubah Jenis Sesi",
    () =>
      import("@/features/keuangan/screens/form-jenis-sesi").then(
        (m) => m.FormJenisSesi
      )
  ),
  detailPage("laporan-keuangan/tagihan", "Tagihan Siswa", () =>
    import("@/features/keuangan/screens/tagihan-siswa").then(
      (m) => m.TagihanSiswa
    )
  ),
  detailPage("laporan-keuangan/tagihan/:billId", "Rincian Tagihan", () =>
    import("@/features/keuangan/screens/rincian-tagihan").then(
      (m) => m.RincianTagihan
    )
  ),
  detailPage("laporan-keuangan/tagihan/:billId/bayar", "Catat Pembayaran", () =>
    import("@/features/keuangan/screens/catat-pembayaran-tagihan").then(
      (m) => m.CatatPembayaranTagihan
    )
  ),
]

const dataMaster: RouteObject[] = [
  detailPage("tutor", "Data Tutor", () =>
    import("@/features/data-master/screens/data-tutor").then((m) => m.DataTutor)
  ),
  detailPage("tutor/tambah", "Tambah Tutor", () =>
    import("@/features/data-master/screens/form-tutor").then((m) => m.FormTutor)
  ),
  detailPage("tutor/:tutorId", "Profil Tutor", () =>
    import("@/features/data-master/screens/profil-tutor").then(
      (m) => m.ProfilTutor
    )
  ),
  detailPage("tutor/:tutorId/ubah", "Ubah Profil Tutor", () =>
    import("@/features/data-master/screens/form-tutor").then((m) => m.FormTutor)
  ),
  detailPage("siswa", "Data Siswa", () =>
    import("@/features/data-master/screens/data-siswa").then((m) => m.DataSiswa)
  ),
  detailPage("siswa/:studentId", "Profil Siswa", () =>
    import("@/features/data-master/screens/profil-siswa").then(
      (m) => m.ProfilSiswa
    )
  ),
]

const manajemenAkun: RouteObject[] = [
  detailPage("akun", "Manajemen Akun", () =>
    import("@/features/manajemen-akun/screens/manajemen-akun").then(
      (m) => m.ManajemenAkun
    )
  ),
  detailPage("akun/tambah", "Tambah Akun", () =>
    import("@/features/manajemen-akun/screens/form-akun").then(
      (m) => m.FormAkun
    )
  ),
  detailPage("akun/:accountId", "Detail Akun", () =>
    import("@/features/manajemen-akun/screens/detail-akun").then(
      (m) => m.DetailAkun
    )
  ),
  detailPage("akun/:accountId/ubah", "Ubah Data Akun", () =>
    import("@/features/manajemen-akun/screens/form-akun").then(
      (m) => m.FormAkun
    )
  ),
]

const lainnya: RouteObject[] = [
  detailPage("riwayat", "Rekap & Riwayat Les", () =>
    import("@/features/rekap-les/screens/rekap-les").then((m) => m.RekapLes)
  ),
  {
    // Daftar pengaturan notifikasi ada di tab Lainnya.
    path: "pengaturan-notifikasi",
    handle: { title: "Pengaturan Notifikasi", hideBottomNav: true },
    loader: () => redirect("/pengelola/lainnya"),
  },
  detailPage("pengaturan-notifikasi/:settingId", "Ubah Notifikasi", () =>
    import("@/features/pengaturan-notifikasi/screens/ubah-notifikasi").then(
      (m) => m.UbahNotifikasi
    )
  ),
  detailPage("riwayat-notifikasi", "Riwayat Notifikasi", () =>
    import("@/features/riwayat-notifikasi/screens/riwayat-notifikasi").then(
      (m) => m.RiwayatNotifikasi
    )
  ),
  detailPage("riwayat-notifikasi/:logId", "Detail Notifikasi", () =>
    import("@/features/riwayat-notifikasi/screens/detail-notifikasi").then(
      (m) => m.DetailNotifikasi
    )
  ),
  detailPage("notifikasi", "Notifikasi", () =>
    import("@/features/notifikasi/screens/notifikasi-pengelola").then(
      (m) => m.NotifikasiPengelola
    )
  ),
  detailPage("siswa/:studentId/ubah", "Ubah Alamat Siswa", () =>
    import("@/features/data-master/screens/ubah-lokasi-siswa").then(
      (m) => m.UbahLokasiSiswa
    )
  ),
]

export const pengelolaRoutes: RoleRoutes = {
  tabs: {
    pendaftaran: lazyScreen(() =>
      import("@/features/verifikasi/screens/verifikasi-pendaftaran").then(
        (m) => m.VerifikasiPendaftaran
      )
    ),
    les: lazyScreen(() =>
      import("@/features/les/screens/les-redirect").then((m) => m.LesRedirect)
    ),
    keuangan: lazyScreen(() =>
      import("@/features/keuangan/screens/keuangan-pengelola").then(
        (m) => m.KeuanganPengelola
      )
    ),
    lainnya: lazyScreen(() =>
      import("@/features/akun/screens/lainnya-pengelola").then(
        (m) => m.LainnyaPengelola
      )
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
