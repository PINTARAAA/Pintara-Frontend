import { detailPage, lazyScreen, type RoleRoutes } from "./route-helpers"

export const waliRoutes: RoleRoutes = {
  tabs: {
    jadwal: lazyScreen(() =>
      import("@/features/jadwal/screens/jadwal-les").then((m) => m.JadwalLes)
    ),
    absensi: lazyScreen(() =>
      import("@/features/absensi/screens/validasi-absensi").then(
        (m) => m.ValidasiAbsensi
      )
    ),
    tagihan: lazyScreen(() =>
      import("@/features/tagihan/screens/tagihan").then((m) => m.Tagihan)
    ),
    akun: lazyScreen(() =>
      import("@/features/akun/screens/akun-wali").then((m) => m.AkunWali)
    ),
  },
  routes: [
    detailPage("akun/ubah", "Ubah Kontak", () =>
      import("@/features/akun/screens/ubah-kontak").then(
        (m) => m.UbahKontakWali
      )
    ),
    detailPage("notifikasi", "Notifikasi", () =>
      import("@/features/notifikasi/screens/notifikasi-wali").then(
        (m) => m.NotifikasiWali
      )
    ),
    detailPage("riwayat", "Riwayat Les", () =>
      import("@/features/absensi/screens/riwayat-les").then((m) => m.RiwayatLes)
    ),
    detailPage("riwayat/:sessionId", "Detail Sesi", () =>
      import("@/features/absensi/screens/detail-riwayat").then(
        (m) => m.DetailRiwayat
      )
    ),
    detailPage("tagihan/:billId", "Detail Tagihan", () =>
      import("@/features/tagihan/screens/detail-tagihan").then(
        (m) => m.DetailTagihan
      )
    ),
    detailPage("tagihan/:billId/bayar", "Pembayaran", () =>
      import("@/features/tagihan/screens/bayar-tagihan").then(
        (m) => m.BayarTagihan
      )
    ),
    detailPage("tagihan/pembayaran/:trxId", "Detail Pembayaran", () =>
      import("@/features/tagihan/screens/detail-pembayaran").then(
        (m) => m.DetailPembayaran
      )
    ),
    detailPage("pembayaran/selesai", "Pembayaran", () =>
      import("@/features/tagihan/screens/pembayaran-selesai").then(
        (m) => m.PembayaranSelesai
      )
    ),
    detailPage("absensi/:sessionId", "Detail Sesi", () =>
      import("@/features/absensi/screens/detail-sesi").then((m) => m.DetailSesi)
    ),
    detailPage("absensi/:sessionId/keberatan", "Ajukan Keberatan", () =>
      import("@/features/absensi/screens/ajukan-keberatan").then(
        (m) => m.AjukanKeberatan
      )
    ),
    detailPage("absensi/:sessionId/ulasan", "Beri Ulasan", () =>
      import("@/features/absensi/screens/beri-ulasan").then((m) => m.BeriUlasan)
    ),
    detailPage("jadwal/berhenti/:requestId", "Pengajuan Berhenti / Cuti", () =>
      import("@/features/jadwal/screens/detail-berhenti").then(
        (m) => m.DetailBerhenti
      )
    ),
    detailPage("jadwal/pengajuan/:requestId", "Pengajuan Perubahan", () =>
      import("@/features/jadwal/screens/detail-pengajuan").then(
        (m) => m.DetailPengajuan
      )
    ),
    detailPage("jadwal/:routineId", "Detail Jadwal", () =>
      import("@/features/jadwal/screens/detail-jadwal").then(
        (m) => m.DetailJadwal
      )
    ),
    detailPage("jadwal/:routineId/ubah", "Ajukan Perubahan", () =>
      import("@/features/jadwal/screens/ajukan-perubahan").then(
        (m) => m.AjukanPerubahan
      )
    ),
    detailPage("jadwal/:routineId/berhenti", "Berhenti / Cuti Les", () =>
      import("@/features/jadwal/screens/ajukan-berhenti").then(
        (m) => m.AjukanBerhenti
      )
    ),
    detailPage("pendaftaran", "Daftar Siswa Baru", () =>
      import("@/features/pendaftaran/screens/pendaftaran-siswa").then(
        (m) => m.PendaftaranSiswa
      )
    ),
    detailPage("pendaftaran/status", "Status Pendaftaran", () =>
      import("@/features/pendaftaran/screens/status-pendaftaran").then(
        (m) => m.StatusPendaftaran
      )
    ),
  ],
}
