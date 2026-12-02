import * as React from "react"
import { Radio as RadioPrimitive } from "@base-ui/react/radio"
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group"
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"
import { CheckIcon, MonitorIcon, MoonIcon, SunIcon } from "lucide-react"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useSidebar } from "@/components/ui/sidebar"
import { TopAppBarButton } from "@/components/ui/top-app-bar"
import { useTheme, type Theme } from "@/app/theme-context"
import { DashboardSection } from "@/features/dashboard/components"
import { cn } from "@/lib/styles"

/*
 * Pilihan tema · Figma PINTARA → Components → 08 · Tema
 * Terang · Gelap · Ikuti sistem, disimpan di localStorage ("pintara-theme"),
 * lihat src/app/theme.tsx.
 *
 * ThemeSetting    : seksi "Tampilan" (Theme option, 3 kartu radiogroup) di
 *                   layar Akun (W8 · T6) dan Lainnya pengelola (mobile).
 * SidebarThemeRow : baris "Tema" + Theme switcher di sidebar desktop; saat
 *                   sidebar diciutkan menjadi tombol ikon tema aktif yang
 *                   membuka popover 3 pilihan.
 * ThemeButton     : shortcut ikon di top app bar Beranda (mobile).
 */
const OPTIONS = [
  { value: "light", label: "Terang", fullLabel: "Terang", icon: SunIcon },
  { value: "dark", label: "Gelap", fullLabel: "Gelap", icon: MoonIcon },
  { value: "system", label: "Sistem", fullLabel: "Ikuti sistem", icon: MonitorIcon },
] as const satisfies readonly { value: Theme; label: string; fullLabel: string; icon: unknown }[]

function useThemeOption() {
  const { theme, setTheme } = useTheme()
  const active = OPTIONS.find((o) => o.value === theme) ?? OPTIONS[2]
  return { active, setTheme }
}

/* ---------- Theme option (kartu pratinjau) ---------- */

/*
 * Pratinjau mini 64px: latar, top bar 12, kartu 36 dengan 2 garis + aksen.
 * Warna tetap (ilustrasi tema), tidak mengikuti mode aktif.
 */
function ThemePreview({ variant }: { variant: "light" | "dark" }) {
  const dark = variant === "dark"
  return (
    <span
      aria-hidden="true"
      className={cn("absolute inset-0", dark ? "bg-primary-900" : "bg-neutral-300")}
    >
      <span className={cn("absolute inset-x-0 top-0 h-3", dark ? "bg-primary-800" : "bg-neutral-white")} />
      <span className={cn("absolute inset-x-2 top-5 h-9 rounded-sm", dark ? "bg-primary-800" : "bg-neutral-white")} />
      <span className={cn("absolute top-6.75 right-9.25 left-3.5 h-1 rounded-[2px]", dark ? "bg-primary-700" : "bg-neutral-500")} />
      <span className={cn("absolute top-8.75 right-13 left-3.5 h-1 rounded-[2px]", dark ? "bg-primary-700" : "bg-neutral-500")} />
      <span className={cn("absolute top-11 right-13.75 left-3.5 h-1.5 rounded-[3px]", dark ? "bg-primary-400" : "bg-primary-500")} />
    </span>
  )
}

function ThemeOptionCard({ option }: { option: (typeof OPTIONS)[number] }) {
  const Icon = option.icon
  return (
    <RadioPrimitive.Root
      value={option.value}
      aria-label={option.fullLabel}
      className={cn(
        "group/theme flex min-w-24 flex-1 flex-col items-center gap-2.5 rounded-(--comp-radius-md) border border-grayscale-border-default bg-grayscale-surface-default p-ns-s outline-none transition-colors",
        "hover:border-grayscale-border-darker focus-visible:ring-2 focus-visible:ring-primary-border-lighter focus-visible:ring-offset-2 focus-visible:ring-offset-grayscale-surface-default",
        /* Selected: border Primary 2px (border 1 + ring 1 agar ukuran tetap) */
        "data-checked:border-primary-surface-default data-checked:shadow-[0_0_0_1px_var(--color-primary-surface-default)]"
      )}
    >
      <span className="relative h-16 w-full overflow-hidden rounded-(--comp-radius-sm)">
        {option.value === "system" ? (
          <>
            <ThemePreview variant="light" />
            <span className="absolute inset-y-0 right-0 left-[52%] overflow-hidden">
              <span className="absolute inset-y-0 right-0 w-[calc(100%/0.48)]">
                <ThemePreview variant="dark" />
              </span>
            </span>
          </>
        ) : (
          <ThemePreview variant={option.value} />
        )}
        <RadioPrimitive.Indicator
          keepMounted={false}
          className="absolute top-1 right-0 flex size-4.5 items-center justify-center rounded-full border-2 border-grayscale-surface-default bg-primary-surface-default text-primary-text-label"
        >
          <CheckIcon aria-hidden="true" strokeWidth={3} className="size-2.5" />
        </RadioPrimitive.Indicator>
      </span>
      <span className="flex items-center gap-ns-xs text-subtitle leading-normal font-bold text-grayscale-text-title group-data-checked/theme:text-primary-text-primary">
        <Icon aria-hidden="true" className="size-4" strokeWidth={2} />
        {option.label}
      </span>
    </RadioPrimitive.Root>
  )
}

function ThemeOptionGroup({ className }: { className?: string }) {
  const { active, setTheme } = useThemeOption()
  return (
    <RadioGroupPrimitive
      aria-label="Tema tampilan"
      value={active.value}
      onValueChange={(v) => setTheme(v as Theme)}
      className={cn("flex gap-ns-s", className)}
    >
      {OPTIONS.map((option) => (
        <ThemeOptionCard key={option.value} option={option} />
      ))}
    </RadioGroupPrimitive>
  )
}

/* Seksi "Tampilan": judul Body/Bold, 3 kartu, keterangan Subtitle */
function ThemeSetting({ className }: { className?: string }) {
  return (
    <DashboardSection title="Tampilan" className={className}>
      <ThemeOptionGroup />
      <p className="text-subtitle leading-normal text-grayscale-text-subtitle">
        Sistem: tampilan otomatis mengikuti pengaturan terang/gelap perangkat
        Anda.
      </p>
    </DashboardSection>
  )
}

/* ---------- Theme switcher (segmented, sidebar desktop) ---------- */

function ThemeSwitcher({ className }: { className?: string }) {
  const { active, setTheme } = useThemeOption()
  return (
    <TooltipPrimitive.Provider delay={300}>
      <div
        role="group"
        aria-label="Tema tampilan"
        className={cn(
          "flex shrink-0 gap-0.5 rounded-full border border-neutral-500 bg-grayscale-surface-subtitle p-0.75 dark:border-grayscale-border-default",
          className
        )}
      >
        {OPTIONS.map((option) => {
          const Icon = option.icon
          const selected = option.value === active.value
          return (
            <TooltipPrimitive.Root key={option.value}>
              <TooltipPrimitive.Trigger
                render={
                  <button
                    type="button"
                    aria-label={option.fullLabel}
                    aria-pressed={selected}
                    onClick={() => setTheme(option.value)}
                    className={cn(
                      "flex h-7.5 w-9 items-center justify-center rounded-full border border-transparent text-grayscale-text-subtitle outline-none transition-colors hover:text-grayscale-text-title focus-visible:ring-2 focus-visible:ring-primary-border-lighter",
                      selected &&
                        "border-neutral-500 bg-grayscale-surface-default text-primary-text-link shadow-[0_1px_3px_rgba(13,38,102,0.1)] hover:text-primary-text-link dark:border-grayscale-border-default"
                    )}
                  />
                }
              >
                <Icon aria-hidden="true" className="size-4.5" strokeWidth={2} />
              </TooltipPrimitive.Trigger>
              <TooltipPrimitive.Portal>
                <TooltipPrimitive.Positioner sideOffset={6} className="z-50">
                  <TooltipPrimitive.Popup className="rounded-(--comp-radius-sm) bg-neutral-black/85 px-ns-s py-ns-2xs text-caption leading-normal text-neutral-white shadow-md data-closed:animate-out data-closed:fade-out-0 data-open:animate-in data-open:fade-in-0">
                    {option.fullLabel}
                  </TooltipPrimitive.Popup>
                </TooltipPrimitive.Positioner>
              </TooltipPrimitive.Portal>
            </TooltipPrimitive.Root>
          )
        })}
      </div>
    </TooltipPrimitive.Provider>
  )
}

/* ---------- Baris Tema sidebar ---------- */

function ThemeMenuContent({
  value,
  onValueChange,
  ...props
}: React.ComponentProps<typeof DropdownMenuContent> & {
  value: string
  onValueChange: (value: Theme) => void
}) {
  return (
    <DropdownMenuContent className="w-auto min-w-48" {...props}>
      <DropdownMenuGroup>
        <DropdownMenuLabel>Tema tampilan</DropdownMenuLabel>
        <DropdownMenuRadioGroup
          value={value}
          onValueChange={(v) => onValueChange(v as Theme)}
        >
          {OPTIONS.map((option) => (
            <DropdownMenuRadioItem
              key={option.value}
              value={option.value}
              className="min-h-12"
              closeOnClick
            >
              <option.icon aria-hidden="true" />
              {option.fullLabel}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuGroup>
    </DropdownMenuContent>
  )
}

/*
 * Open   : baris 40px, pl 12 pr 4, "Tema" Subtitle/Bold Grayscale/Text/subtitle
 *          + Theme switcher di kanan.
 * Toggle : tombol ikon tema aktif (44px) → popover 3 pilihan.
 */
function SidebarThemeRow() {
  const { collapsed } = useSidebar()
  const { active, setTheme } = useThemeOption()

  if (!collapsed) {
    return (
      <div
        data-slot="sidebar-theme-row"
        className="flex h-10 shrink-0 items-center justify-between pr-ns-2xs pl-ns-m"
      >
        <span className="text-subtitle leading-normal font-bold text-grayscale-text-subtitle">
          Tema
        </span>
        <ThemeSwitcher />
      </div>
    )
  }

  const Icon = active.icon
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Tema: ${active.fullLabel}. Ganti`}
        title={`Tema: ${active.fullLabel}`}
        className="flex h-11 w-full shrink-0 items-center justify-center rounded-md text-primary-text-link outline-none transition-colors hover:bg-grayscale-surface-subtitle focus-visible:ring-2 focus-visible:ring-primary-border-lighter data-popup-open:bg-grayscale-surface-subtitle"
      >
        <Icon aria-hidden="true" className="size-5" />
      </DropdownMenuTrigger>
      <ThemeMenuContent
        side="right"
        align="end"
        value={active.value}
        onValueChange={setTheme}
      />
    </DropdownMenu>
  )
}

function ThemeButton({ className }: { className?: string }) {
  const { active, setTheme } = useThemeOption()
  const Icon = active.icon

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <TopAppBarButton
            label={`Tema: ${active.fullLabel}. Ganti`}
            className={className}
          />
        }
      >
        <Icon />
      </DropdownMenuTrigger>
      <ThemeMenuContent
        align="end"
        value={active.value}
        onValueChange={setTheme}
      />
    </DropdownMenu>
  )
}

export { ThemeSetting, ThemeOptionGroup, ThemeSwitcher, SidebarThemeRow, ThemeButton }
