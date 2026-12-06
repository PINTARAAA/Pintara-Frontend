import * as React from "react"
import type { LucideIcon } from "lucide-react"
import { ChevronDownIcon } from "lucide-react"
import {
  NavLink,
  Outlet,
  useLocation,
  useMatch,
  useMatches,
} from "react-router"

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
  useSidebar,
} from "@/components/ui/sidebar"
import { useMediaQuery, WIDE_DESKTOP_QUERY } from "@/hooks"
import { cn } from "@/lib/styles"

/*
 * AppShell · layout route untuk area satu peran (Wali Murid, Tutor,
 * Pengelola). Halaman dirender di <Outlet />.
 *
 * Mobile (< lg 768px, sesuai Figma): BottomNavigation menempel di bawah, berisi
 *   menu utama + menu utilitas (Akun/Lainnya). Layar detail/formulir
 *   menyembunyikannya lewat `handle: { hideBottomNav: true }` pada route.
 * Tablet & desktop (≥ lg 768px): Sidebar di kiri (Figma → Components →
 *   Sidebar): menu utama di atas, menu utilitas di grup bawah, bisa
 *   diciutkan. Sidebar tetap tampil di layar detail.
 *   - Desktop (≥ 1024px): Sidebar mendorong konten; pilihan ciut/terbuka
 *     wali & tutor disimpan di localStorage. Sidebar pengelola selalu terbuka.
 *   - Tablet (768–1023px): selalu mulai sebagai navigation rail (80px, ikon +
 *     label kecil). Tombol "Buka" membuka Sidebar penuh sebagai laci yang
 *     melayang di atas konten (dengan scrim), jadi konten tidak terjepit.
 *     Laci menutup saat menu dipilih, scrim diketuk, atau Esc ditekan.
 *     Selama laci terbuka konten di belakangnya `inert` (tidak bisa
 *     difokus/di-Tab) dan halaman tidak bisa di-scroll; setelah ditutup lewat
 *     Esc/scrim fokus kembali ke tombol yang membukanya.
 *
 * Navigasi tidak ikut di-render ulang saat berpindah halaman.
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
type SidebarGroup = { label?: string; items: NavItem[] }

type RouteHandle = { hideBottomNav?: boolean }

const COLLAPSED_KEY = "pintara-sidebar-collapsed"

function readStoredCollapsed() {
  try {
    return localStorage.getItem(COLLAPSED_KEY) === "1"
  } catch {
    /* localStorage tidak tersedia (mode privat ketat) */
    return false
  }
}

/*
 * Keadaan Sidebar per lebar layar: desktop = ciut/terbuka (tersimpan),
 * tablet = rail atau laci melayang (tidak disimpan, selalu mulai tertutup).
 */
function useShellSidebar({ collapsible }: { collapsible: boolean }) {
  const isWide = useMediaQuery(WIDE_DESKTOP_QUERY)
  const { pathname } = useLocation()
  const [desktopCollapsed, setDesktopCollapsed] =
    React.useState(readStoredCollapsed)
  const [drawerOpen, setDrawerOpen] = React.useState(false)
  /* Elemen yang membuka laci (tombol "Buka"), untuk mengembalikan fokus */
  const returnFocusRef = React.useRef<HTMLElement | null>(null)
  const restoreFocusRef = React.useRef(false)

  /* Tutup lewat Esc/scrim: fokus kembali ke pembuka laci */
  const dismissDrawer = React.useCallback(() => {
    restoreFocusRef.current = true
    setDrawerOpen(false)
  }, [])

  /* Tutup laci saat berpindah halaman atau melewati batas 1024px */
  const [prev, setPrev] = React.useState({ pathname, isWide })
  if (prev.pathname !== pathname || prev.isWide !== isWide) {
    setPrev({ pathname, isWide })
    setDrawerOpen(false)
  }

  React.useEffect(() => {
    if (!drawerOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      /* Esc yang sudah ditangani popup lain (dialog, menu Tema) diabaikan */
      if (event.key === "Escape" && !event.defaultPrevented) dismissDrawer()
    }
    /* Kunci scroll halaman di belakang laci */
    const root = document.documentElement
    const previousOverflow = root.style.overflow
    root.style.overflow = "hidden"
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("keydown", onKeyDown)
      root.style.overflow = previousOverflow
    }
  }, [drawerOpen, dismissDrawer])

  React.useEffect(() => {
    if (drawerOpen || !restoreFocusRef.current) return
    restoreFocusRef.current = false
    returnFocusRef.current?.focus()
  }, [drawerOpen])

  const setCollapsed = (next: boolean) => {
    if (!isWide) {
      if (!next && document.activeElement instanceof HTMLElement) {
        returnFocusRef.current = document.activeElement
      }
      if (next) restoreFocusRef.current = true
      setDrawerOpen(!next)
      return
    }
    setDesktopCollapsed(next)
    try {
      localStorage.setItem(COLLAPSED_KEY, next ? "1" : "0")
    } catch {
      /* abaikan: pilihan hanya berlaku selama sesi */
    }
  }

  return {
    isWide,
    collapsed: isWide ? collapsible && desktopCollapsed : !drawerOpen,
    setCollapsed,
    drawer: !isWide && drawerOpen,
    closeDrawer: dismissDrawer,
  }
}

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

function SideItem({ item }: { item: NavItem }) {
  const active = useIsActive(item)
  if (item.children?.length) {
    return <SideGroupItem item={item} active={active} />
  }

  const Icon = item.icon
  return (
    <SidebarNavItem
      icon={<Icon />}
      label={item.sidebarLabel ?? item.label}
      active={active}
      render={<NavLink to={item.to} end={item.end} />}
    />
  )
}

/*
 * Menu sidebar bertingkat: baris induk tetap menaut ke `item.to`, tombol
 * panah membuka/menutup daftar anak. Terbuka otomatis saat salah satu anak
 * aktif (termasuk saat halaman dibuka langsung lewat tautan/notifikasi).
 */
function SideGroupItem({
  item,
  active,
}: {
  item: NavItem
  active: boolean
}) {
  const Icon = item.icon
  const { pathname } = useLocation()
  const { collapsed } = useSidebar()
  const hasActiveChild =
    item.children?.some((child) => matchesPath(pathname, child.to)) ?? false
  const [open, setOpen] = React.useState(hasActiveChild)
  const [seen, setSeen] = React.useState(pathname)
  if (seen !== pathname) {
    setSeen(pathname)
    if (hasActiveChild) setOpen(true)
  }

  /* Rail sempit: submenu tidak muat, tampilkan menu induk saja */
  if (collapsed) {
    return (
      <SidebarNavItem
        icon={<Icon />}
        label={item.sidebarLabel ?? item.label}
        active={active}
        render={<NavLink to={item.to} end={item.end} />}
      />
    )
  }

  return (
    <div className="flex flex-col gap-ns-3xs">
      <div className="relative">
        <SidebarNavItem
          icon={<Icon />}
          label={item.sidebarLabel ?? item.label}
          active={active}
          render={<NavLink to={item.to} end={item.end} />}
          className="pr-11"
        />
        <button
          type="button"
          aria-label={open ? "Tutup submenu" : "Buka submenu"}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="absolute inset-y-0 right-ns-s flex w-8 items-center justify-center rounded-(--comp-radius-sm) text-grayscale-text-body outline-none hover:bg-grayscale-surface-subtitle focus-visible:ring-2 focus-visible:ring-primary-border-lighter"
        >
          <ChevronDownIcon
            aria-hidden="true"
            className={cn("size-4 transition-transform", open && "rotate-180")}
          />
        </button>
      </div>
      {open && (
        <div className="flex flex-col gap-ns-3xs">
          {item.children?.map((child) => (
            <SidebarNavItem
              key={child.to}
              icon={
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-current"
                />
              }
              label={child.label}
              active={
                child.exact
                  ? pathname === child.to
                  : matchesPath(pathname, child.to)
              }
              render={<NavLink to={child.to} end />}
              className="h-10 pl-ns-3xl"
            />
          ))}
        </div>
      )}
    </div>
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
  const { isWide, collapsed, setCollapsed, drawer, closeDrawer } =
    useShellSidebar({
      /* Sidebar berkelompok pengelola tidak bisa diciutkan di desktop (Figma) */
      collapsible: !sidebarGroups,
    })
  /* Laci tablet melayang di atas konten; tempat rail 80px tetap dipertahankan */
  const sidebarProps = {
    collapsed,
    onCollapsedChange: setCollapsed,
    className: cn(drawer && "fixed inset-y-0 left-0 z-40 shadow-xl"),
  }
  const hideBottomNav = useMatches().some(
    (match) => (match.handle as RouteHandle | undefined)?.hideBottomNav
  )

  return (
    <div className="flex flex-1 flex-col lg:flex-row">
      {/* sticky = stacking context sendiri: naik di atas scrim saat laci terbuka */}
      <div
        className={cn(
          "hidden shrink-0 lg:sticky lg:top-0 lg:block lg:h-dvh lg:w-20 wide:w-auto",
          drawer && "z-40"
        )}
      >
        {sidebarGroups ? (
          /* Figma Sidebar / Pengelola: jarak antargrup 8px agar muat 900px */
          <Sidebar
            {...sidebarProps}
            className={cn("gap-ns-s", sidebarProps.className)}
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
                  {group.label && !collapsed && (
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
            {(sidebarUtilityItems?.length ||
              sidebarFooter ||
              sidebarUtilityLead) && (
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
            {/* Tombol buka/tutup laci hanya di tablet */}
            {!isWide && <SidebarToggle collapseLabel="Tutup sidebar" />}
          </Sidebar>
        ) : (
          <Sidebar {...sidebarProps}>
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
            <SidebarToggle
              lead={sidebarToggleLead}
              collapseLabel={isWide ? undefined : "Tutup sidebar"}
            />
          </Sidebar>
        )}
      </div>

      {drawer && (
        <div
          aria-hidden="true"
          data-slot="sidebar-scrim"
          onClick={closeDrawer}
          className="fixed inset-0 z-30 hidden bg-neutral-black/30 animate-in fade-in-0 lg:block dark:bg-neutral-black/60"
        />
      )}

      <div inert={drawer} className="flex min-w-0 flex-1 flex-col">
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
