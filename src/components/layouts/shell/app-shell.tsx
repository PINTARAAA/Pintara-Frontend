import type * as React from "react"
import type { LucideIcon } from "lucide-react"
import { NavLink, Outlet, useMatch, useMatches } from "react-router"

import {
  BottomNavigation,
  BottomNavigationItem,
} from "@/components/ui/bottom-navigation"
import {
  Sidebar,
  SidebarBrand,
  SidebarNav,
  SidebarNavItem,
  SidebarToggle,
} from "@/components/ui/sidebar"
import { useMediaQuery, WIDE_DESKTOP_QUERY } from "@/hooks"

/*
 * AppShell · layout route untuk area satu peran (Wali Murid, Tutor,
 * Pengelola). Halaman dirender di <Outlet />.
 *
 * Mobile (< lg 768px, sesuai Figma): BottomNavigation menempel di bawah, berisi
 *   menu utama + menu utilitas (Akun/Lainnya). Layar detail/formulir
 *   menyembunyikannya lewat `handle: { hideBottomNav: true }` pada route.
 * Tablet & desktop (≥ lg 768px): Sidebar di kiri (Figma → Components →
 *   Sidebar): menu utama di atas, menu utilitas di grup bawah, bisa
 *   diciutkan. Sidebar tetap tampil di layar detail. Di tablet (< 1024px)
 *   Sidebar mulai dalam keadaan diciutkan (80px) agar konten tetap lega;
 *   sidebar berkelompok pengelola (tanpa tombol ciutkan) selalu ciut di sana.
 *
 * Navigasi tidak ikut di-render ulang saat berpindah halaman.
 */
type NavItem = {
  label: string
  to: string
  icon: LucideIcon
  /* true = aktif hanya bila URL sama persis (untuk Beranda/index) */
  end?: boolean
  /* Label di sidebar desktop bila berbeda dari bottom navigation, mis. "Riwayat les" */
  sidebarLabel?: string
}

/* Grup menu sidebar desktop; label opsional tampil sebagai judul kecil */
type SidebarGroup = { label?: string; items: NavItem[] }

type RouteHandle = { hideBottomNav?: boolean }

function useIsActive(item: NavItem) {
  return useMatch({ path: item.to, end: item.end ?? false }) != null
}

function BottomItem({ item }: { item: NavItem }) {
  const Icon = item.icon
  return (
    <BottomNavigationItem
      icon={<Icon />}
      label={item.label}
      active={useIsActive(item)}
      render={<NavLink to={item.to} end={item.end} />}
    />
  )
}

function SideItem({ item }: { item: NavItem }) {
  const Icon = item.icon
  return (
    <SidebarNavItem
      icon={<Icon />}
      label={item.sidebarLabel ?? item.label}
      active={useIsActive(item)}
      render={<NavLink to={item.to} end={item.end} />}
    />
  )
}

function AppShell({
  items,
  utilityItems = [],
  sidebarItems = items,
  sidebarUtilityList = utilityItems,
  sidebarGroups,
  sidebarUtilityItems,
  sidebarFooter,
  sidebarUtilityLead,
  sidebarToggleLead,
}: {
  /* Menu utama (Beranda, Jadwal, …) */
  items: NavItem[]
  /* Menu utilitas (Akun, Lainnya): grup bawah Sidebar, akhir BottomNavigation */
  utilityItems?: NavItem[]
  /*
   * Opsional, khusus sidebar desktop (tanpa grup): menu utama & utilitas bila
   * berbeda dari bottom navigation, mis. wali menambah "Riwayat les" dan
   * "Notifikasi". Default: `items` / `utilityItems`.
   */
  sidebarItems?: NavItem[]
  sidebarUtilityList?: NavItem[]
  /*
   * Opsional, khusus desktop: menu sidebar berkelompok (Figma → Sidebar /
   * Pengelola) menggantikan `items` + `utilityItems` di sidebar. Tanpa
   * tombol ciutkan. BottomNavigation mobile tetap memakai `items`.
   */
  sidebarGroups?: SidebarGroup[]
  sidebarUtilityItems?: NavItem[]
  /* Elemen tambahan di grup bawah sidebar berkelompok, mis. tombol Keluar */
  sidebarFooter?: React.ReactNode
  /*
   * Elemen di awal grup bawah sidebar berkelompok (pengelola), sebelum
   * Notifikasi, mis. baris "Tema"
   */
  sidebarUtilityLead?: React.ReactNode
  /*
   * Elemen di grup "Ciutkan sidebar" (wali, tutor), tepat di atas tombol,
   * mis. baris "Tema"
   */
  sidebarToggleLead?: React.ReactNode
}) {
  const isWide = useMediaQuery(WIDE_DESKTOP_QUERY)
  const hideBottomNav = useMatches().some(
    (match) => (match.handle as RouteHandle | undefined)?.hideBottomNav
  )

  return (
    <div className="flex flex-1 flex-col lg:flex-row">
      {sidebarGroups ? (
        /* Figma Sidebar / Pengelola: jarak antargrup 8px agar muat 900px */
        <Sidebar
          collapsed={!isWide}
          className="hidden gap-ns-s lg:sticky lg:top-0 lg:flex lg:h-dvh"
        >
          <SidebarBrand />
          <SidebarNav aria-label="Menu utama" className="flex-1 gap-ns-s">
            {sidebarGroups.map((group, index) => (
              <div
                key={group.label ?? index}
                role="group"
                aria-label={group.label}
                className="flex flex-col gap-ns-3xs"
              >
                {group.label && isWide && (
                  <p className="px-ns-m py-ns-2xs text-caption font-bold text-grayscale-text-caption uppercase">
                    {group.label}
                  </p>
                )}
                {group.items.map((item) => (
                  <SideItem key={item.to} item={item} />
                ))}
              </div>
            ))}
          </SidebarNav>
          {(sidebarUtilityItems?.length || sidebarFooter || sidebarUtilityLead) && (
            <SidebarNav
              aria-label="Menu lainnya"
              className="gap-ns-3xs border-t border-grayscale-surface-disabled pt-ns-m"
            >
              {sidebarUtilityLead}
              {sidebarUtilityItems?.map((item) => (
                <SideItem key={item.to} item={item} />
              ))}
              {sidebarFooter}
            </SidebarNav>
          )}
        </Sidebar>
      ) : (
        /* key: ganti keadaan awal (ciut/terbuka) saat melewati batas 1024px */
        <Sidebar
          key={isWide ? "wide" : "tablet"}
          defaultCollapsed={!isWide}
          className="hidden lg:sticky lg:top-0 lg:flex lg:h-dvh"
        >
          <SidebarBrand />
          <SidebarNav aria-label="Menu utama" className="flex-1">
            {sidebarItems.map((item) => (
              <SideItem key={item.to} item={item} />
            ))}
          </SidebarNav>
          {sidebarUtilityList.length > 0 && (
            <SidebarNav aria-label="Menu lainnya">
              {sidebarUtilityList.map((item) => (
                <SideItem key={item.to} item={item} />
              ))}
            </SidebarNav>
          )}
          <SidebarToggle lead={sidebarToggleLead} />
        </Sidebar>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <Outlet />
      </div>

      {!hideBottomNav && (
        <BottomNavigation className="sticky bottom-0 z-20 lg:hidden">
          {[...items, ...utilityItems].map((item) => (
            <BottomItem key={item.to} item={item} />
          ))}
        </BottomNavigation>
      )}
    </div>
  )
}

export { AppShell, type NavItem, type SidebarGroup }
