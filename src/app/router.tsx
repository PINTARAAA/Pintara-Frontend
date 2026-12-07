import type * as React from "react"
import { createBrowserRouter, Outlet, redirect, type RouteObject } from "react-router"

import { ROLE_NAV, type Role } from "./navigation"
import { HomeIndex, HomeLayout, RoleShell, type HomeData } from "./routes/role-shell"
import { PageLoader } from "./page-loader"
import {
  getSessionRole,
  redirectIfAuthenticated,
  requirePasswordChangeAccess,
  requireRole,
} from "./auth-guards"
import RouteError from "@/pages/error/error"
import { AppFrame } from "@/components"

/*
 * Daftar route aplikasi.
 *
 *   /masuk                      → AuthLayout
 *   /                           → AppShell + beranda sesuai peran yang login
 *   /:peran/…  (wali, tutor, pengelola) → AppShell; /:peran saja → /
 *     ├─ layar tab              → bottom nav (mobile) / sidebar (desktop)
 *     └─ layar detail/formulir  → handle.hideBottomNav: tanpa bottom nav di
 *                                 mobile, sidebar tetap tampil di desktop
 *
 * Tiap halaman di-lazy-load agar hanya diunduh saat dibuka. File route
 * meng-export default komponennya; `toRoute` mengubahnya ke { Component }.
 */
const toRoute = (module: { default: React.ComponentType }) => ({
  Component: module.default,
})

const placeholder = () => import("@/app/routes/placeholder").then(toRoute)
const beranda: Record<Role, () => Promise<{ Component: React.ComponentType }>> = {
  wali: () => import("@/pages/dashboard/beranda-wali").then(toRoute),
  tutor: () => import("@/pages/dashboard/beranda-tutor").then(toRoute),
  pengelola: () => import("@/pages/dashboard/beranda-pengelola").then(toRoute),
}
const placeholderDetail = () =>
  import("@/app/routes/placeholder-detail").then(toRoute)

/* Layar tab yang sudah dibangun (sisanya memakai placeholder), kunci = path tab */
const TAB_SCREENS: Record<string, () => Promise<{ Component: React.ComponentType }>> = {
  "/wali/jadwal": () => import("@/pages/jadwal/jadwal-les").then(toRoute),
  "/wali/absensi": () =>
    import("@/pages/absensi/validasi-absensi").then(toRoute),
  "/wali/tagihan": () => import("@/pages/tagihan/tagihan").then(toRoute),
  "/wali/akun": () => import("@/pages/akun/akun-wali").then(toRoute),
  "/tutor/jadwal": () => import("@/pages/jadwal/jadwal-tutor").then(toRoute),
  "/tutor/presensi": () => import("@/pages/presensi/presensi").then(toRoute),
  "/tutor/riwayat": () => import("@/pages/presensi/riwayat-tutor").then(toRoute),
  "/tutor/akun": () => import("@/pages/akun/akun-tutor").then(toRoute),
  "/pengelola/pendaftaran": () =>
    import("@/pages/verifikasi/verifikasi-pendaftaran").then(toRoute),
  "/pengelola/les": () => import("@/pages/les/les-redirect").then(toRoute),
  "/pengelola/keuangan": () =>
    import("@/pages/tagihan/keuangan-pengelola").then(toRoute),
  "/pengelola/lainnya": () =>
    import("@/pages/akun/lainnya-pengelola").then(toRoute),
}

/* Layar turunan per peran (di luar tab navigasi) */
const EXTRA_ROUTES: Partial<Record<Role, RouteObject[]>> = {
  pengelola: [
    /* P2b · Konsultasi calon wali dari landing page (temuan #44) —
       submenu Pendaftaran (sidebar desktop, sub-nav di layar) */
    {
      path: "konsultasi",
      handle: { title: "Konsultasi" },
      lazy: () => import("@/pages/konsultasi/daftar-konsultasi").then(toRoute),
    },
    {
      path: "konsultasi/:consultationId",
      handle: { title: "Detail Konsultasi", hideBottomNav: true },
      lazy: () => import("@/pages/konsultasi/detail-konsultasi").then(toRoute),
    },
    /* P2 · Verifikasi Pendaftaran */
    {
      path: "pendaftaran/:registrationId",
      handle: { title: "Detail Pendaftaran", hideBottomNav: true },
      lazy: () => import("@/pages/verifikasi/detail-pendaftaran").then(toRoute),
    },
    {
      path: "pendaftaran/:registrationId/tolak",
      handle: { title: "Tolak Pendaftaran", hideBottomNav: true },
      lazy: () => import("@/pages/verifikasi/tolak-pendaftaran").then(toRoute),
    },
    {
      path: "pendaftaran/:registrationId/ubah",
      handle: { title: "Perbaiki Data", hideBottomNav: true },
      lazy: () => import("@/pages/verifikasi/perbaiki-pendaftaran").then(toRoute),
    },
    /* P3–P5 · Daftar Les: menu sendiri di sidebar, sub-nav di mobile */
    {
      path: "les/pencocokan",
      handle: { title: "Pencocokan" },
      lazy: () =>
        import("@/pages/pencocokan/pencocokan-pengelola").then(toRoute),
    },
    {
      path: "les/penawaran",
      handle: { title: "Penawaran" },
      lazy: () =>
        import("@/pages/penawaran/penawaran-pengelola").then(toRoute),
    },
    {
      path: "les/jadwal",
      handle: { title: "Jadwal Aktif" },
      lazy: () => import("@/pages/jadwal-les/jadwal-aktif").then(toRoute),
    },
    {
      path: "les/jadwal/pengajuan",
      handle: { title: "Pengajuan Perubahan" },
      lazy: () =>
        import("@/pages/jadwal-les/pengajuan-perubahan").then(toRoute),
    },
    {
      path: "les/jadwal/perlu-dijadwalkan",
      handle: { title: "Perlu Dijadwalkan" },
      lazy: () =>
        import("@/pages/jadwal-les/perlu-dijadwalkan").then(toRoute),
    },
    /* P3 · Pencocokan Tutor (?sebagian=1 → kecocokan sebagian) */
    {
      path: "les/pencocokan/:registrationId",
      handle: { title: "Cocokkan Tutor", hideBottomNav: true },
      lazy: () => import("@/pages/pencocokan/cocokkan-tutor").then(toRoute),
    },
    {
      /* Temuan #45 · Usulkan jadwal lain bila tidak ada tutor cocok */
      path: "les/pencocokan/:registrationId/usulan-jadwal",
      handle: { title: "Usulkan Jadwal Lain", hideBottomNav: true },
      lazy: () => import("@/pages/pencocokan/usulkan-jadwal").then(toRoute),
    },
    /* P4 · Penawaran Tutor */
    {
      path: "les/penawaran/:registrationId/buat",
      handle: { title: "Buat Penawaran", hideBottomNav: true },
      lazy: () => import("@/pages/penawaran/buat-penawaran").then(toRoute),
    },
    {
      path: "les/penawaran/:offerId",
      handle: { title: "Detail Penawaran", hideBottomNav: true },
      lazy: () => import("@/pages/penawaran/detail-penawaran").then(toRoute),
    },
    {
      path: "les/penawaran/:offerId/ditolak",
      handle: { title: "Catat Penolakan", hideBottomNav: true },
      lazy: () => import("@/pages/penawaran/catat-penolakan").then(toRoute),
    },
    /* P5 · Atur Jadwal Les */
    {
      path: "les/jadwal/atur/:offerId",
      handle: { title: "Atur Jadwal Les", hideBottomNav: true },
      lazy: () => import("@/pages/jadwal-les/atur-jadwal").then(toRoute),
    },
    {
      path: "les/jadwal/:pairId/ubah",
      handle: { title: "Atur Jadwal Les", hideBottomNav: true },
      lazy: () => import("@/pages/jadwal-les/atur-jadwal").then(toRoute),
    },
    {
      path: "les/jadwal/pengajuan/:requestId",
      handle: { title: "Pengajuan Perubahan", hideBottomNav: true },
      lazy: () => import("@/pages/jadwal-les/tinjau-pengajuan").then(toRoute),
    },
    /* Temuan #49 · path sama dengan tujuan notifikasi BE */
    {
      path: "pengajuan-berhenti/:requestId",
      handle: { title: "Pengajuan Berhenti / Cuti", hideBottomNav: true },
      lazy: () => import("@/pages/jadwal-les/tinjau-berhenti").then(toRoute),
    },
    /* P6 · Verifikasi Final Presensi (?bulan=YYYY-MM) */
    {
      path: "presensi",
      handle: { title: "Verifikasi Presensi", hideBottomNav: true },
      lazy: () => import("@/pages/presensi/verifikasi-presensi").then(toRoute),
    },
    {
      path: "presensi/keberatan/:sessionId",
      handle: { title: "Tinjau Keberatan", hideBottomNav: true },
      lazy: () => import("@/pages/presensi/tinjau-keberatan").then(toRoute),
    },
    {
      /* Temuan #46 · Tinjau koreksi presensi dari tutor */
      path: "koreksi-presensi/:correctionId",
      handle: { title: "Tinjau Koreksi", hideBottomNav: true },
      lazy: () => import("@/pages/presensi/tinjau-koreksi").then(toRoute),
    },
    /* P7 · Rekap & Pembayaran Honor (:month = YYYY-MM) */
    {
      path: "keuangan/honor/:month/:tutorId",
      handle: { title: "Rincian Honor", hideBottomNav: true },
      lazy: () => import("@/pages/tagihan/rincian-honor").then(toRoute),
    },
    {
      path: "keuangan/honor/:month/:tutorId/bayar",
      handle: { title: "Catat Pembayaran", hideBottomNav: true },
      lazy: () => import("@/pages/tagihan/catat-pembayaran-honor").then(toRoute),
    },
    /* P8 · Laporan Keuangan (?bulan=YYYY-MM) */
    {
      path: "laporan-keuangan",
      handle: { title: "Laporan Keuangan", hideBottomNav: true },
      lazy: () => import("@/pages/tagihan/laporan-keuangan").then(toRoute),
    },
    /* #42 · Tarif per sesi ke wali */
    {
      path: "laporan-keuangan/tarif",
      handle: { title: "Tarif per Sesi", hideBottomNav: true },
      lazy: () => import("@/pages/tagihan/tarif-sesi").then(toRoute),
    },
    {
      path: "laporan-keuangan/tagihan",
      handle: { title: "Tagihan Siswa", hideBottomNav: true },
      lazy: () => import("@/pages/tagihan/tagihan-siswa").then(toRoute),
    },
    {
      path: "laporan-keuangan/tagihan/:billId",
      handle: { title: "Rincian Tagihan", hideBottomNav: true },
      lazy: () => import("@/pages/tagihan/rincian-tagihan-siswa").then(toRoute),
    },
    {
      path: "laporan-keuangan/tagihan/:billId/bayar",
      handle: { title: "Catat Pembayaran", hideBottomNav: true },
      lazy: () =>
        import("@/pages/tagihan/catat-pembayaran-tagihan").then(toRoute),
    },
    /* P9 · Data Tutor & Siswa (?q=…&mapel=…&lokasi=…&status=…) */
    {
      path: "tutor",
      handle: { title: "Data Tutor", hideBottomNav: true },
      lazy: () => import("@/pages/data-master/data-tutor").then(toRoute),
    },
    {
      path: "tutor/tambah",
      handle: { title: "Tambah Tutor", hideBottomNav: true },
      lazy: () => import("@/pages/data-master/form-tutor").then(toRoute),
    },
    {
      path: "tutor/:tutorId",
      handle: { title: "Profil Tutor", hideBottomNav: true },
      lazy: () => import("@/pages/data-master/profil-tutor").then(toRoute),
    },
    {
      path: "tutor/:tutorId/ubah",
      handle: { title: "Ubah Profil Tutor", hideBottomNav: true },
      lazy: () => import("@/pages/data-master/form-tutor").then(toRoute),
    },
    {
      path: "siswa",
      handle: { title: "Data Siswa", hideBottomNav: true },
      lazy: () => import("@/pages/data-master/data-siswa").then(toRoute),
    },
    {
      path: "siswa/:studentId",
      handle: { title: "Profil Siswa", hideBottomNav: true },
      lazy: () => import("@/pages/data-master/profil-siswa").then(toRoute),
    },
    /* P10 · Manajemen Akun (?peran=wali|tutor|pengelola&q=…) */
    {
      path: "akun",
      handle: { title: "Manajemen Akun", hideBottomNav: true },
      lazy: () => import("@/pages/manajemen-akun/manajemen-akun").then(toRoute),
    },
    {
      path: "akun/tambah",
      handle: { title: "Tambah Akun", hideBottomNav: true },
      lazy: () => import("@/pages/manajemen-akun/form-akun").then(toRoute),
    },
    {
      path: "akun/:accountId",
      handle: { title: "Detail Akun", hideBottomNav: true },
      lazy: () => import("@/pages/manajemen-akun/detail-akun").then(toRoute),
    },
    {
      path: "akun/:accountId/ubah",
      handle: { title: "Ubah Data Akun", hideBottomNav: true },
      lazy: () => import("@/pages/manajemen-akun/form-akun").then(toRoute),
    },
    /* P11 · Rekap & Riwayat Les (?tab=…&bulan=YYYY-MM&tutor=…&siswa=…) */
    {
      path: "riwayat",
      handle: { title: "Rekap & Riwayat Les", hideBottomNav: true },
      lazy: () => import("@/pages/rekap-les/rekap-les").then(toRoute),
    },
    /* P12 · Pengaturan Notifikasi */
    {
      path: "pengaturan-notifikasi",
      handle: { title: "Pengaturan Notifikasi", hideBottomNav: true },
      lazy: () =>
        import("@/pages/pengaturan-notifikasi/pengaturan-notifikasi").then(
          toRoute
        ),
    },
    {
      path: "pengaturan-notifikasi/:settingId",
      handle: { title: "Ubah Notifikasi", hideBottomNav: true },
      lazy: () =>
        import("@/pages/pengaturan-notifikasi/ubah-notifikasi").then(toRoute),
    },
    /* P13 · Riwayat Notifikasi (?status=…&jenis=…&periode=…) */
    {
      path: "riwayat-notifikasi",
      handle: { title: "Riwayat Notifikasi", hideBottomNav: true },
      lazy: () =>
        import("@/pages/riwayat-notifikasi/riwayat-notifikasi").then(toRoute),
    },
    {
      path: "riwayat-notifikasi/:logId",
      handle: { title: "Detail Notifikasi", hideBottomNav: true },
      lazy: () =>
        import("@/pages/riwayat-notifikasi/detail-notifikasi").then(toRoute),
    },
    /* P14 · Notifikasi */
    {
      path: "notifikasi",
      handle: { title: "Notifikasi", hideBottomNav: true },
      lazy: () => import("@/pages/notifikasi/notifikasi-pengelola").then(toRoute),
    },
    /*
     * SEMENTARA: layar yang belum dibuat memakai placeholder —
     * ubah profil siswa (belum ada di Figma P9)
     */
    ...[
      ["siswa/:studentId/ubah", "Ubah Profil Siswa"],
    ].map(([path, title]) => ({
      path,
      handle: { title, hideBottomNav: true },
      lazy: placeholderDetail,
    })),
  ],
  tutor: [
    /* T9 · Honor (temuan #50) */
    {
      path: "honor",
      handle: { title: "Honor", hideBottomNav: true },
      lazy: () => import("@/pages/tagihan/honor-tutor").then(toRoute),
    },
    {
      path: "honor/:month",
      handle: { title: "Rincian Honor", hideBottomNav: true },
      lazy: () => import("@/pages/tagihan/rincian-honor-tutor").then(toRoute),
    },
    /* T6 · Ubah kontak & ketersediaan sendiri (temuan #48) */
    {
      path: "akun/ubah",
      handle: { title: "Ubah Kontak", hideBottomNav: true },
      lazy: () => import("@/pages/akun/ubah-kontak-tutor").then(toRoute),
    },
    {
      path: "akun/ketersediaan",
      handle: { title: "Ubah Ketersediaan", hideBottomNav: true },
      lazy: () => import("@/pages/akun/ubah-ketersediaan").then(toRoute),
    },
    /* T8 · Penawaran Mengajar (temuan #41) */
    {
      path: "penawaran",
      handle: { title: "Penawaran Mengajar", hideBottomNav: true },
      lazy: () => import("@/pages/penawaran/penawaran-tutor").then(toRoute),
    },
    {
      path: "penawaran/:offerId",
      handle: { title: "Detail Penawaran", hideBottomNav: true },
      lazy: () =>
        import("@/pages/penawaran/detail-penawaran-tutor").then(toRoute),
    },
    {
      path: "penawaran/:offerId/tolak",
      handle: { title: "Tolak Penawaran", hideBottomNav: true },
      lazy: () =>
        import("@/pages/penawaran/tolak-penawaran-tutor").then(toRoute),
    },
    /* T7 · Notifikasi */
    {
      path: "notifikasi",
      handle: { title: "Notifikasi", hideBottomNav: true },
      lazy: () => import("@/pages/notifikasi/notifikasi-tutor").then(toRoute),
    },
    /* T5 · Jadwal */
    {
      /* Detail & konfirmasi pengajuan perubahan jadwal */
      path: "jadwal/pengajuan/:requestId",
      handle: { title: "Pengajuan Perubahan", hideBottomNav: true },
      lazy: () =>
        import("@/pages/jadwal/detail-pengajuan-tutor").then(toRoute),
    },
    {
      path: "jadwal/:sessionId",
      handle: { title: "Detail Jadwal", hideBottomNav: true },
      lazy: () => import("@/pages/jadwal/detail-jadwal-tutor").then(toRoute),
    },
    {
      path: "jadwal/:sessionId/ubah",
      handle: { title: "Ajukan Perubahan", hideBottomNav: true },
      lazy: () =>
        import("@/pages/jadwal/ajukan-perubahan-tutor").then(toRoute),
    },
    /* T2 · Presensi & Dokumentasi */
    /* T3 · Status Presensi (?bulan=YYYY-MM) */
    {
      path: "presensi/status",
      handle: { title: "Status Presensi", hideBottomNav: true },
      lazy: () => import("@/pages/presensi/status-presensi").then(toRoute),
    },
    {
      path: "presensi/status/:sessionId",
      handle: { title: "Detail Presensi", hideBottomNav: true },
      lazy: () => import("@/pages/presensi/detail-presensi").then(toRoute),
    },
    {
      /* Temuan #46 · Ajukan koreksi presensi */
      path: "presensi/status/:sessionId/koreksi",
      handle: { title: "Ajukan Koreksi", hideBottomNav: true },
      lazy: () => import("@/pages/presensi/ajukan-koreksi").then(toRoute),
    },
    {
      path: "presensi/:sessionId",
      handle: { title: "Isi Presensi", hideBottomNav: true },
      lazy: () => import("@/pages/presensi/isi-presensi").then(toRoute),
    },
  ],
  wali: [
    /* W8 · Ubah kontak sendiri (temuan #48) */
    {
      path: "akun/ubah",
      handle: { title: "Ubah Kontak", hideBottomNav: true },
      lazy: () => import("@/pages/akun/ubah-kontak-wali").then(toRoute),
    },
    /* W9 · Notifikasi */
    {
      path: "notifikasi",
      handle: { title: "Notifikasi", hideBottomNav: true },
      lazy: () => import("@/pages/notifikasi/notifikasi-wali").then(toRoute),
    },
    /* W7 · Riwayat Les */
    {
      path: "riwayat",
      handle: { title: "Riwayat Les", hideBottomNav: true },
      lazy: () => import("@/pages/absensi/riwayat-les").then(toRoute),
    },
    {
      path: "riwayat/:sessionId",
      handle: { title: "Detail Sesi", hideBottomNav: true },
      lazy: () => import("@/pages/absensi/detail-riwayat").then(toRoute),
    },
    /* W6 · Tagihan & Pembayaran */
    {
      path: "tagihan/:billId",
      handle: { title: "Detail Tagihan", hideBottomNav: true },
      lazy: () => import("@/pages/tagihan/detail-tagihan").then(toRoute),
    },
    {
      path: "tagihan/:billId/bayar",
      handle: { title: "Pembayaran", hideBottomNav: true },
      lazy: () => import("@/pages/tagihan/bayar-tagihan").then(toRoute),
    },
    {
      path: "tagihan/pembayaran/:trxId",
      handle: { title: "Detail Pembayaran", hideBottomNav: true },
      lazy: () => import("@/pages/tagihan/detail-pembayaran").then(toRoute),
    },
    /* Tujuan PAYMENT_FINISH_URL BE setelah halaman Snap Midtrans */
    {
      path: "pembayaran/selesai",
      handle: { title: "Pembayaran", hideBottomNav: true },
      lazy: () => import("@/pages/tagihan/pembayaran-selesai").then(toRoute),
    },
    /* W5 · Validasi Absensi & Ulasan */
    {
      path: "absensi/:sessionId",
      handle: { title: "Detail Sesi", hideBottomNav: true },
      lazy: () => import("@/pages/absensi/detail-sesi").then(toRoute),
    },
    {
      path: "absensi/:sessionId/keberatan",
      handle: { title: "Ajukan Keberatan", hideBottomNav: true },
      lazy: () => import("@/pages/absensi/ajukan-keberatan").then(toRoute),
    },
    {
      path: "absensi/:sessionId/ulasan",
      handle: { title: "Beri Ulasan", hideBottomNav: true },
      lazy: () => import("@/pages/absensi/beri-ulasan").then(toRoute),
    },
    /* W4 · Jadwal Les & Perubahan Jadwal */
    {
      /* Lanjutan #49 · status pengajuan berhenti/cuti */
      path: "jadwal/berhenti/:requestId",
      handle: { title: "Pengajuan Berhenti / Cuti", hideBottomNav: true },
      lazy: () => import("@/pages/jadwal/detail-berhenti").then(toRoute),
    },
    {
      path: "jadwal/pengajuan/:requestId",
      handle: { title: "Pengajuan Perubahan", hideBottomNav: true },
      lazy: () => import("@/pages/jadwal/detail-pengajuan").then(toRoute),
    },
    {
      path: "jadwal/:routineId",
      handle: { title: "Detail Jadwal", hideBottomNav: true },
      lazy: () => import("@/pages/jadwal/detail-jadwal").then(toRoute),
    },
    {
      path: "jadwal/:routineId/ubah",
      handle: { title: "Ajukan Perubahan", hideBottomNav: true },
      lazy: () => import("@/pages/jadwal/ajukan-perubahan").then(toRoute),
    },
    /* Temuan #49 · Berhenti / cuti les */
    {
      path: "jadwal/:routineId/berhenti",
      handle: { title: "Berhenti / Cuti Les", hideBottomNav: true },
      lazy: () => import("@/pages/jadwal/ajukan-berhenti").then(toRoute),
    },
    {
      /* W2 · Pendaftaran Siswa */
      path: "pendaftaran",
      handle: { title: "Daftar Siswa Baru", hideBottomNav: true },
      lazy: () =>
        import("@/pages/pendaftaran/pendaftaran-siswa").then(toRoute),
    },
    {
      /* W3 · Status Pendaftaran (?id=… untuk pendaftaran tertentu) */
      path: "pendaftaran/status",
      handle: { title: "Status Pendaftaran", hideBottomNav: true },
      lazy: () =>
        import("@/pages/pendaftaran/status-pendaftaran").then(toRoute),
    },
  ],
}

const PLACEHOLDER_DETAILS: RouteObject[] = [
  {
    path: "notifikasi",
    handle: { title: "Notifikasi", hideBottomNav: true },
    lazy: placeholderDetail,
  },
  {
    path: "contoh",
    handle: { title: "Contoh Detail", hideBottomNav: true },
    lazy: placeholderDetail,
  },
]

/* Route satu peran: semua layarnya di dalam AppShell; berandanya ada di "/" */
function roleRoutes(role: Role): RouteObject {
  const { main, utility } = ROLE_NAV[role]
  const [, ...tabs] = [...main, ...utility]
  const extras = EXTRA_ROUTES[role] ?? []
  return {
    path: role,
    loader: () => requireRole(role),
    element: <RoleShell role={role} />,
    children: [
      { index: true, loader: () => redirect("/") },
      ...tabs.map((tab) => ({
        path: tab.to.replace(`/${role}/`, ""),
        handle: { title: tab.label },
        lazy: TAB_SCREENS[tab.to] ?? placeholder,
      })),
      ...extras,
      /* SEMENTARA: layar detail yang belum dibangun (dilewati bila sudah ada) */
      ...PLACEHOLDER_DETAILS.filter(
        (p) => !extras.some((route) => route.path === p.path)
      ),
    ],
  }
}

const homeRoute: RouteObject = {
  id: "home",
  /* Tamu → Landing page; sudah masuk → Beranda sesuai peran */
  loader: async (): Promise<HomeData> => {
    const role = await getSessionRole()
    if (!role) {
      const { default: Component } = await import("@/pages/landing/landing")
      return { role: null, Component }
    }
    const { Component } = await beranda[role]()
    return { role, Component }
  },
  Component: HomeLayout,
  children: [{ index: true, handle: { title: "Beranda" }, Component: HomeIndex }],
}

export const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <AppFrame>
        <Outlet />
      </AppFrame>
    ),
    errorElement: <RouteError />,
    hydrateFallbackElement: <PageLoader />,
    children: [
      homeRoute,
      {
        path: "masuk",
        loader: redirectIfAuthenticated,
        lazy: () => import("@/pages/auth/login").then(toRoute),
      },
      /* Temuan #36 · Ganti password (semua peran; wajib bila mustChangePassword) */
      {
        path: "ganti-password",
        loader: requirePasswordChangeAccess,
        lazy: () => import("@/pages/auth/ganti-password").then(toRoute),
      },
      /* Temuan #36 · Lupa password (tanpa token) */
      {
        path: "lupa-password",
        loader: redirectIfAuthenticated,
        lazy: () => import("@/pages/auth/lupa-password").then(toRoute),
      },
      roleRoutes("wali"),
      roleRoutes("tutor"),
      roleRoutes("pengelola"),
      {
        path: "*",
        lazy: () => import("@/pages/error/not-found").then(toRoute),
      },
    ],
  },
])
