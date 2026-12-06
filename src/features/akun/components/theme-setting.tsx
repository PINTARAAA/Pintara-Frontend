import { Radio as RadioPrimitive } from "@base-ui/react/radio"
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group"
import { CheckIcon, MonitorIcon, MoonIcon, SunIcon } from "lucide-react"

import { useTheme, type Theme } from "@/app/theme-context"
import { DashboardSection } from "@/features/dashboard/components"
import { cn } from "@/lib/styles"

/*
 * Pilihan tema · Figma PINTARA → Components → 08 · Tema
 * Terang · Gelap · Ikuti sistem, disimpan di localStorage ("pintara-theme"),
 * lihat src/app/theme.tsx.
 *
 * ThemeSetting : seksi "Tampilan" (Theme option, 3 kartu radiogroup) di layar
 *                Akun (W8 · T6) dan Lainnya pengelola (mobile).
 * Kontrol tema di sidebar desktop sudah dihapus (keputusan terbaru); tema
 * tetap mengikuti nilai tersimpan/default.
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

export { ThemeSetting, ThemeOptionGroup }
