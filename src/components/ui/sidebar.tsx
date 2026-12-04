"use client"

import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { PanelLeftCloseIcon, PanelLeftOpenIcon } from "lucide-react"

import pintaraLogo from "@/assets/pintara-logo-transparent.png"
import { useControllableState } from "@/hooks/state/use-controllable-state"
import { cn } from "@/lib/styles"

/*
 * Sidebar · Figma PINTARA → Components → 04 · Navigation → Sidebar
 *
 * State Open (264px) dan Toggle/diciutkan (80px). Padding 16 / 12, gap 16,
 * border Grayscale/Surface/disabled. Item 44px, radius 8, ikon 20px, teks 13;
 * item aktif = Primary/Surface/subtitle + teks tebal Primary/Text/primary.
 *
 * Saat diciutkan (navigation rail) tiap item tetap menampilkan label kecil
 * (Caption 11px) di bawah ikon: di layar sentuh tidak ada hover, jadi
 * tooltip saja tidak cukup untuk mengenali ikon.
 *
 * <Sidebar collapsed={collapsed} onCollapsedChange={setCollapsed}>
 *   <SidebarBrand />
 *   <SidebarNav aria-label="Menu utama" className="flex-1">
 *     <SidebarNavItem icon={<HouseIcon />} label="Beranda" active render={<Link to="/" />} />
 *   </SidebarNav>
 *   <SidebarNav aria-label="Menu lainnya">…</SidebarNav>
 *   <SidebarToggle />
 * </Sidebar>
 */

type SidebarContextValue = {
  collapsed: boolean
  setCollapsed: (collapsed: boolean) => void
}

const SidebarContext = React.createContext<SidebarContextValue | null>(null)

function useSidebar() {
  const ctx = React.useContext(SidebarContext)
  if (!ctx) throw new Error("Komponen Sidebar* harus berada di dalam <Sidebar>")
  return ctx
}

function Sidebar({
  collapsed: collapsedProp,
  defaultCollapsed = false,
  onCollapsedChange,
  className,
  children,
  ...props
}: React.ComponentProps<"aside"> & {
  collapsed?: boolean
  defaultCollapsed?: boolean
  onCollapsedChange?: (collapsed: boolean) => void
}) {
  const [collapsed, setCollapsed] = useControllableState({
    value: collapsedProp,
    defaultValue: defaultCollapsed,
    onChange: onCollapsedChange,
  })

  return (
    <SidebarContext.Provider value={{ collapsed, setCollapsed }}>
      <aside
        data-slot="sidebar"
        data-collapsed={collapsed || undefined}
        className={cn(
          "group/sidebar flex h-full shrink-0 flex-col gap-ns-l overflow-x-hidden overflow-y-auto overscroll-contain border-r border-grayscale-surface-disabled bg-grayscale-surface-default py-ns-l transition-[width] duration-200",
          /* Rail sempit: scrollbar disembunyikan agar label tidak terpotong */
          collapsed ? "w-20 px-ns-xs [scrollbar-width:none]" : "w-66 px-ns-m [scrollbar-width:thin]",
          className
        )}
        {...props}
      >
        {children}
      </aside>
    </SidebarContext.Provider>
  )
}

/*
 * Logo PINTARA 48px + nama produk (Headline/Bold). Logo berlatar transparan
 * agar menyatu dengan latar Sidebar di mode gelap.
 */
function SidebarBrand({
  name = "PINTARA",
  logo = pintaraLogo,
  className,
  ...props
}: React.ComponentProps<"div"> & { name?: string; logo?: string }) {
  const { collapsed } = useSidebar()
  return (
    <div
      data-slot="sidebar-brand"
      className={cn(
        "flex h-14 shrink-0 items-center gap-ns-s overflow-hidden",
        collapsed ? "justify-center" : "pl-ns-2xs",
        className
      )}
      {...props}
    >
      <img
        src={logo}
        alt={collapsed ? name : ""}
        className="size-12 shrink-0 object-cover"
      />
      {!collapsed && (
        <span className="text-headline font-bold whitespace-nowrap text-grayscale-text-title">
          {name}
        </span>
      )}
    </div>
  )
}

function SidebarNav({
  className,
  ...props
}: React.ComponentProps<"nav">) {
  return (
    <nav
      data-slot="sidebar-nav"
      /*
       * Tidak menyusut: bila layar terlalu pendek (mis. ponsel landscape),
       * seluruh Sidebar yang di-scroll, bukan menu utama yang terjepit habis
       */
      className={cn("flex shrink-0 flex-col gap-ns-2xs", className)}
      {...props}
    />
  )
}

function SidebarNavItem({
  icon,
  label,
  active,
  className,
  render,
  ...props
}: Omit<useRender.ComponentProps<"a">, "children"> & {
  icon: React.ReactNode
  label: string
  active?: boolean
}) {
  const { collapsed } = useSidebar()
  return useRender({
    defaultTagName: "a",
    render,
    props: mergeProps<"a">(
      {
        "data-slot": "sidebar-nav-item",
        "data-active": active || undefined,
        "aria-current": active ? "page" : undefined,
        /* Label rail bisa terpotong 2 baris: title menampilkan versi utuh */
        title: collapsed ? label : undefined,
        className: cn(
          "relative flex h-11 shrink-0 items-center gap-ns-m rounded-md text-subtitle font-normal text-grayscale-text-body transition-colors outline-none",
          "hover:bg-grayscale-surface-subtitle focus-visible:ring-2 focus-visible:ring-primary-border-lighter",
          /*
           * Figma .Sidebar item Active: tint 50% + indikator kiri 3×20 px.
           * Gelap tetap blok penuh (tokens.css): 50% nyaris tak terlihat.
           */
          "data-active:bg-primary-surface-subtitle/50 dark:data-active:bg-primary-surface-subtitle data-active:font-bold data-active:text-primary-text-primary",
          "data-active:before:absolute data-active:before:top-1/2 data-active:before:left-1 data-active:before:h-5 data-active:before:w-[3px] data-active:before:-translate-y-1/2 data-active:before:rounded-full data-active:before:bg-primary-surface-default",
          "[&_svg]:size-5 [&_svg]:shrink-0 [&_svg]:text-grayscale-text-body data-active:[&_svg]:text-primary-text-primary",
          collapsed
            ? "h-auto min-h-13 w-full flex-col justify-center gap-ns-2xs px-0 py-ns-xs"
            : "w-full px-ns-m",
          className
        ),
        children: (
          <>
            {icon}
            {collapsed ? (
              <span className="line-clamp-2 w-full text-center text-caption leading-tight">
                {label}
              </span>
            ) : (
              <span className="min-w-0 flex-1 truncate">{label}</span>
            )}
          </>
        ),
      } as React.ComponentProps<"a">,
      props
    ),
  })
}

/*
 * Kontrol bawah: "Ciutkan sidebar" / ikon buka. `lead` tampil di grup yang
 * sama, di atas tombol (Figma: baris "Tema" + Theme switcher).
 */
function SidebarToggle({
  className,
  collapseLabel = "Ciutkan sidebar",
  expandLabel = "Buka sidebar",
  railLabel = "Buka",
  lead,
  ...props
}: React.ComponentProps<"button"> & {
  collapseLabel?: string
  expandLabel?: string
  /* Label kecil di bawah ikon saat diciutkan */
  railLabel?: string
  lead?: React.ReactNode
}) {
  const { collapsed, setCollapsed } = useSidebar()
  const Icon = collapsed ? PanelLeftOpenIcon : PanelLeftCloseIcon
  return (
    <div
      data-slot="sidebar-toggle"
      className="flex shrink-0 flex-col gap-0.5 border-t border-grayscale-surface-disabled pt-ns-m"
    >
      {lead}
      <button
        type="button"
        aria-label={collapsed ? expandLabel : collapseLabel}
        aria-expanded={!collapsed}
        onClick={() => setCollapsed(!collapsed)}
        className={cn(
          "group/toggle flex w-full items-center gap-ns-2xs text-subtitle text-grayscale-text-body outline-none",
          collapsed ? "min-h-13 flex-col justify-center gap-0.5 py-ns-2xs" : "h-11 pl-ns-2xs",
          className
        )}
        {...props}
      >
        <span className="flex size-9 items-center justify-center rounded-(--comp-radius-sm) text-primary-text-link transition-colors group-hover/toggle:bg-primary-surface-subtitle group-focus-visible/toggle:ring-2 group-focus-visible/toggle:ring-primary-border-lighter">
          <Icon className="size-5" />
        </span>
        {collapsed ? (
          <span className="text-caption leading-tight text-grayscale-text-body">{railLabel}</span>
        ) : (
          <span className="whitespace-nowrap">{collapseLabel}</span>
        )}
      </button>
    </div>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export { Sidebar, SidebarBrand, SidebarNav, SidebarNavItem, SidebarToggle, useSidebar }
