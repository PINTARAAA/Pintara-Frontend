import {
  BellIcon,
  BookOpenIcon,
  CalendarIcon,
  ClipboardCheckIcon,
  FileTextIcon,
  GraduationCapIcon,
  HouseIcon,
  LibraryIcon,
  LockIcon,
  MenuIcon,
  MessageCircleIcon,
  UserIcon,
  UserPlusIcon,
  UserSearchIcon,
  UsersIcon,
  WalletIcon,
} from "lucide-react"

import type { NavItem, SidebarNavGroup } from "@/components"
import type { Role } from "@/types/auth"
export type { Role }

export const ROLE_NAV: Record<
  Role,
  {
    main: NavItem[]
    utility: NavItem[]
    sidebarExtra?: { main?: NavItem[]; utility?: NavItem[] }
  }
> = {
  wali: {
    main: [
      { label: "Beranda", to: "/", icon: HouseIcon, end: true },
      { label: "Jadwal", to: "/wali/jadwal", icon: CalendarIcon },
      { label: "Absensi", to: "/wali/absensi", icon: ClipboardCheckIcon },
      { label: "Tagihan", to: "/wali/tagihan", icon: WalletIcon },
    ],
    utility: [{ label: "Akun", to: "/wali/akun", icon: UserIcon }],
    sidebarExtra: {
      main: [{ label: "Riwayat les", to: "/wali/riwayat", icon: BookOpenIcon }],
      utility: [
        { label: "Notifikasi", to: "/wali/notifikasi", icon: BellIcon },
      ],
    },
  },
  tutor: {
    main: [
      {
        label: "Beranda",
        to: "/",
        icon: HouseIcon,
        end: true,
        activeOn: ["/tutor/penawaran"],
      },
      { label: "Jadwal", to: "/tutor/jadwal", icon: CalendarIcon },
      { label: "Presensi", to: "/tutor/presensi", icon: ClipboardCheckIcon },
      {
        label: "Riwayat",
        sidebarLabel: "Riwayat les",
        to: "/tutor/riwayat",
        icon: BookOpenIcon,
      },
    ],
    utility: [{ label: "Akun", to: "/tutor/akun", icon: UserIcon }],
    sidebarExtra: {
      utility: [
        { label: "Notifikasi", to: "/tutor/notifikasi", icon: BellIcon },
      ],
    },
  },
  pengelola: {
    main: [
      { label: "Beranda", to: "/", icon: HouseIcon, end: true },
      {
        label: "Pendaftaran",
        to: "/pengelola/pendaftaran",
        icon: UserPlusIcon,
        activeOn: ["/pengelola/konsultasi"],
        children: [
          { label: "Pendaftaran", to: "/pengelola/pendaftaran" },
          { label: "Konsultasi", to: "/pengelola/konsultasi" },
        ],
      },
      { label: "Les", to: "/pengelola/les", icon: CalendarIcon },
      { label: "Keuangan", to: "/pengelola/keuangan", icon: WalletIcon },
    ],
    utility: [{ label: "Lainnya", to: "/pengelola/lainnya", icon: MenuIcon }],
  },
}

export const ROLE_SIDEBAR: Partial<
  Record<
    Role,
    { groups: SidebarNavGroup[]; utility: NavItem[]; logoutDescription: string }
  >
> = {
  pengelola: {
    logoutDescription:
      "Anda perlu masuk lagi dengan email/username dan password untuk mengelola data LBB.",
    groups: [
      {
        items: [{ label: "Beranda", to: "/", icon: HouseIcon, end: true }],
      },
      {
        label: "Operasional",
        items: [
          {
            label: "Pendaftaran",
            to: "/pengelola/pendaftaran",
            icon: UserPlusIcon,
            activeOn: ["/pengelola/konsultasi"],
            children: [
              { label: "Pendaftaran", to: "/pengelola/pendaftaran" },
              { label: "Konsultasi", to: "/pengelola/konsultasi" },
            ],
          },
          {
            label: "Pencocokan",
            to: "/pengelola/les/pencocokan",
            icon: UserSearchIcon,
            children: [
              { label: "Antrean", to: "/pengelola/les/pencocokan" },
              { label: "Penawaran", to: "/pengelola/les/penawaran" },
            ],
          },
          {
            label: "Jadwal",
            to: "/pengelola/les/jadwal",
            icon: CalendarIcon,
            activeOn: ["/pengelola/pengajuan-berhenti"],
            children: [
              {
                label: "Jadwal Aktif",
                to: "/pengelola/les/jadwal",
                exact: true,
              },
              {
                label: "Pengajuan Perubahan",
                to: "/pengelola/les/jadwal/pengajuan",
              },
              {
                label: "Perlu Dijadwalkan",
                to: "/pengelola/les/jadwal/perlu-dijadwalkan",
              },
            ],
          },
          {
            label: "Presensi",
            to: "/pengelola/presensi",
            icon: ClipboardCheckIcon,
          },
          { label: "Keuangan", to: "/pengelola/keuangan", icon: WalletIcon },
        ],
      },
      {
        label: "Data master",
        items: [
          {
            label: "Data tutor",
            to: "/pengelola/tutor",
            icon: GraduationCapIcon,
          },
          { label: "Data siswa", to: "/pengelola/siswa", icon: UsersIcon },
          {
            label: "Mata pelajaran",
            to: "/pengelola/mapel",
            icon: LibraryIcon,
          },
          { label: "Manajemen akun", to: "/pengelola/akun", icon: LockIcon },
        ],
      },
      {
        label: "Laporan",
        items: [
          {
            label: "Rekap & riwayat les",
            to: "/pengelola/riwayat",
            icon: BookOpenIcon,
          },
          {
            label: "Laporan keuangan",
            to: "/pengelola/laporan-keuangan",
            icon: FileTextIcon,
          },
          {
            label: "Riwayat notifikasi",
            to: "/pengelola/riwayat-notifikasi",
            icon: MessageCircleIcon,
          },
        ],
      },
    ],
    utility: [
      { label: "Notifikasi", to: "/pengelola/notifikasi", icon: BellIcon },
    ],
  },
}
