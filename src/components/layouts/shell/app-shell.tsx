import * as React from "react"
import type { LucideIcon } from "lucide-react"
import {
  ChevronDownIcon,
  PanelLeftCloseIcon,
  PanelLeftOpenIcon,
} from "lucide-react"
import { NavLink, Outlet, useLocation, useMatch, useMatches } from "react-router"

import pintaraLogo from "@/assets/pintara-logo-transparent.png"
import {
  BottomNavigation,
  BottomNavigationItem,
} from "@/components/ui/bottom-navigation"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar"
import { cn } from "@/lib/styles"

/*
 * AppShell · layout route untuk area satu peran (Wali Murid, Tutor,
 * Pengelola). Halaman dirender di <Outlet />.
 *
 * Mobile (< lg 768px, sesuai Figma): BottomNavigation menempel di bawah.
 * Layar detail/formulir menyembunyikannya lewat `handle: { hideBottomNav: true }`.
 *
 * Tablet & desktop (≥ lg 768px): Sidebar shadcn (Base UI) di kiri — Brand di
 * header, menu peran di content, baris Tema + tombol ciutkan + menu pengguna
 * (Pengaturan/Keluar) di footer. Sidebar bisa diciutkan menjadi rail ikon
 * dengan tooltip (Cmd/Ctrl+B atau tombol ciutkan).
 */
type NavSubItem = {
  label: string
  to: string
  /* true = aktif hanya bila URL persis sama (anak yang menjadi awalan anak lain) */
  exact?: boolean
}

type NavItem = {
  label: string
  to: string
  icon: LucideIcon
  /* true = aktif hanya bila URL sama persis (untuk Beranda/index) */
  end?: boolean
  /* Label di sidebar desktop bila berbeda dari bottom navigation, mis. "Riwayat les" */
  sidebarLabel?: string
  /*
   * Awalan path lain yang juga menandai menu ini aktif, mis. Beranda tutor
   * tetap aktif di /tutor/penawaran (dibuka dari tugas Beranda)
   */
  activeOn?: string[]
  /*
   * Sub-menu sidebar bertingkat (hanya desktop). Induk tetap menaut ke `to`,
   * otomatis terbuka saat salah satu anak aktif. Bottom navigation mobile
   * memakai menu induk apa adanya; halaman anak dijangkau lewat sub-nav di
   * dalam layar.
   */
  children?: NavSubItem[]
}

/* Grup menu sidebar desktop; label opsional tampil sebagai judul kecil */
type SidebarNavGroup = { label?: string; items: NavItem[] }

type RouteHandle = { hideBottomNav?: boolean }

/* Cocok bila URL sama persis atau berada di bawah path ini */
function matchesPath(pathname: string, path: string) {
  return pathname === path || pathname.startsWith(`${path}/`)
}

function useIsActive(item: NavItem) {
  const match = useMatch({ path: item.to, end: item.end ?? false }) != null
  const { pathname } = useLocation()
  return (
    match ||
    item.children?.some((child) => matchesPath(pathname, child.to)) ||
    (item.activeOn?.some((path) => matchesPath(pathname, path)) ?? false)
  )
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

function SidebarBrand() {
  const { state } = useSidebar()
  const collapsed = state === "collapsed"
  return (
    <div
      data-slot="sidebar-brand"
      className={cn(
        "flex h-14 shrink-0 items-center gap-ns-s overflow-hidden",
        collapsed ? "justify-center" : "pl-ns-2xs"
      )}
    >
      <img
        src={pintaraLogo}
        alt={collapsed ? "PINTARA" : ""}
        className={cn(
          "shrink-0 object-cover",
          collapsed ? "size-8" : "size-10"
        )}
      />
      {!collapsed && (
        <span className="text-headline font-bold whitespace-nowrap text-grayscale-text-title">
          PINTARA
        </span>
      )}
    </div>
  )
}

function SideItem({ item }: { item: NavItem }) {
  const active = useIsActive(item)
  const Icon = item.icon
  const label = item.sidebarLabel ?? item.label

  if (item.children?.length) {
    return <SideGroupItem item={item} active={active} />
  }

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        isActive={active}
        tooltip={label}
        render={<NavLink to={item.to} end={item.end} />}
      >
        <Icon />
        <span>{label}</span>
      </SidebarMenuButton>
    </SidebarMenuItem>
  )
}

/*
 * Menu sidebar bertingkat: baris induk menaut ke `item.to`, tombol panah
 * membuka/menutup daftar anak. Terbuka otomatis saat salah satu anak aktif
 * (termasuk saat halaman dibuka langsung lewat tautan/notifikasi).
 */
function SideGroupItem({ item, active }: { item: NavItem; active: boolean }) {
  const Icon = item.icon
  const label = item.sidebarLabel ?? item.label
  const { pathname } = useLocation()
  const { state } = useSidebar()
  const collapsed = state === "collapsed"
  const hasActiveChild =
    item.children?.some((child) => matchesPath(pathname, child.to)) ?? false
  const [open, setOpen] = React.useState(hasActiveChild)
  const [seen, setSeen] = React.useState(pathname)
  if (seen !== pathname) {
    setSeen(pathname)
    if (hasActiveChild) setOpen(true)
  }

  return (
    <SidebarMenuItem className="relative">
      <SidebarMenuButton
        isActive={active}
        tooltip={label}
        className={cn(!collapsed && "pr-9")}
        render={<NavLink to={item.to} end={item.end} />}
      >
        <Icon />
        <span>{label}</span>
      </SidebarMenuButton>
      {!collapsed && (
        <button
          type="button"
          aria-label={open ? "Tutup submenu" : "Buka submenu"}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="absolute top-1.5 right-1 flex size-6 items-center justify-center rounded-(--comp-radius-sm) text-sidebar-foreground outline-none transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring"
        >
          <ChevronDownIcon
            aria-hidden="true"
            className={cn("size-4 transition-transform", open && "rotate-180")}
          />
        </button>
      )}
      {!collapsed && open && (
        <SidebarMenuSub>
          {item.children?.map((child) => (
            <SidebarMenuSubItem key={child.to}>
              <SidebarMenuSubButton
                isActive={
                  child.exact
                    ? pathname === child.to
                    : matchesPath(pathname, child.to)
                }
                render={<NavLink to={child.to} end />}
              >
                <span>{child.label}</span>
              </SidebarMenuSubButton>
            </SidebarMenuSubItem>
          ))}
        </SidebarMenuSub>
      )}
    </SidebarMenuItem>
  )
}

function SidebarCollapseButton() {
  const { state, toggleSidebar } = useSidebar()
  const collapsed = state === "collapsed"
  const Icon = collapsed ? PanelLeftOpenIcon : PanelLeftCloseIcon
  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        tooltip={collapsed ? "Buka sidebar" : "Ciutkan sidebar"}
        onClick={toggleSidebar}
        className="text-sidebar-foreground/80"
      >
        <Icon />
        <span>{collapsed ? "Buka" : "Ciutkan sidebar"}</span>
      </SidebarMenuButton>
    </SidebarMenuItem>
  )
}

function SideMenu({ items }: { items: NavItem[] }) {
  return (
    <SidebarMenu>
      {items.map((item) => (
        <SideItem key={item.to} item={item} />
      ))}
    </SidebarMenu>
  )
}

function SideGroupBlock({ group }: { group: SidebarNavGroup }) {
  return (
    <SidebarGroup>
      {group.label && <SidebarGroupLabel>{group.label}</SidebarGroupLabel>}
      <SidebarGroupContent>
        <SideMenu items={group.items} />
      </SidebarGroupContent>
    </SidebarGroup>
  )
}

function AppShell({
  items,
  utilityItems = [],
  sidebarItems = items,
  sidebarUtilityList = utilityItems,
  sidebarGroups,
  sidebarUtilityItems,
  sidebarFooterNav,
  sidebarFooter,
}: {
  /* Menu utama (Beranda, Jadwal, …) */
  items: NavItem[]
  /* Menu utilitas (Akun, Lainnya): grup bawah Sidebar, akhir BottomNavigation */
  utilityItems?: NavItem[]
  /*
   * Opsional, khusus sidebar desktop (tanpa grup): menu utama & utilitas bila
   * berbeda dari bottom navigation, mis. wali menambah "Riwayat les".
   * Default: `items` / `utilityItems`.
   */
  sidebarItems?: NavItem[]
  sidebarUtilityList?: NavItem[]
  /*
   * Opsional, khusus desktop: menu sidebar berkelompok (Figma → Sidebar /
   * Pengelola) menggantikan `items` + `utilityItems` di sidebar.
   */
  sidebarGroups?: SidebarNavGroup[]
  sidebarUtilityItems?: NavItem[]
  /* Menu tambahan di footer sidebar, di atas tombol "Ciutkan sidebar" (mis. Notifikasi) */
  sidebarFooterNav?: NavItem[]
  /* Elemen tambahan di footer sidebar, mis. menu pengguna (Pengaturan/Keluar) */
  sidebarFooter?: React.ReactNode
}) {
  const hideBottomNav = useMatches().some(
    (match) => (match.handle as RouteHandle | undefined)?.hideBottomNav
  )

  const groups: SidebarNavGroup[] = sidebarGroups ?? [
    { items: sidebarItems },
    ...(sidebarUtilityList.length
      ? [{ items: sidebarUtilityList }]
      : []),
  ]

  return (
    <SidebarProvider className="flex-col lg:flex-row">
      <Sidebar collapsible="icon" className="border-sidebar-border">
        <SidebarHeader className="px-ns-2xs">
          <SidebarBrand />
        </SidebarHeader>
        <SidebarContent>
          {groups.map((group, index) => (
            <SideGroupBlock key={group.label ?? index} group={group} />
          ))}
          {sidebarGroups && sidebarUtilityItems?.length ? (
            <SidebarGroup>
              <SidebarGroupContent>
                <SideMenu items={sidebarUtilityItems} />
              </SidebarGroupContent>
            </SidebarGroup>
          ) : null}
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            {sidebarFooterNav?.map((item) => (
              <SideItem key={item.to} item={item} />
            ))}
            <SidebarCollapseButton />
          </SidebarMenu>
          {sidebarFooter}
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>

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
    </SidebarProvider>
  )
}

export { AppShell, type NavItem, type SidebarNavGroup }
