import { ChevronDownIcon, UserPlusIcon } from "lucide-react"
import { Link } from "react-router"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  filterButtonClass,
} from "@/components"
import type { WaliStudent } from "@/types/dashboard"
import { InitialsAvatar } from "@/features/dashboard/components/initials-avatar"
import { cn } from "@/lib/styles"

/*
 * StudentSwitcher · Figma PINTARA → Components → 09 · Filter → Student
 * switcher: gaya Filter button (radius 8, tinggi 36, pl 6 pr 10, gap 6) +
 * avatar 24, label "Anak" (Grayscale/Text/subtitle) + "Nama · Kelas" tebal,
 * chevron 16. Wali dengan lebih dari satu anak dapat berganti anak; seluruh
 * isi beranda mengikuti. Static = satu anak (dan tanpa `addStudentTo`):
 * tanpa chevron, bukan tombol. `addStudentTo` menambah item "Daftarkan anak" di akhir
 * menu (ke W2 · Pendaftaran Siswa; tambahan di luar Figma).
 *
 * Banyak anak (mis. 10+): daftar anak di dalam menu bergulir sendiri
 * (maks. ±6 baris) sehingga label dan "Daftarkan anak" tetap terlihat.
 * Nama panjang di tombol dipotong dengan elipsis.
 */
function StudentSwitcher({
  students,
  value,
  onValueChange,
  align = "start",
  addStudentTo,
}: {
  students: WaliStudent[]
  value: string
  onValueChange: (id: string) => void
  /* Perataan menu: "end" saat switcher di kanan Page header desktop */
  align?: "start" | "end"
  addStudentTo?: string
}) {
  const active = students.find((s) => s.id === value) ?? students[0]
  const content = (
    <>
      <InitialsAvatar
        initials={active.initials}
        size="sm"
        className="size-6"
      />
      <span className="text-grayscale-text-subtitle">Anak</span>
      <span className="min-w-0 truncate font-bold text-grayscale-text-title">
        {active.name} · {active.grade}
      </span>
    </>
  )

  if (students.length < 2 && !addStudentTo) {
    return (
      <div
        className={cn(
          filterButtonClass,
          "w-fit max-w-full pr-2.5 pl-1.5 hover:border-grayscale-border-default hover:bg-grayscale-surface-default"
        )}
      >
        {content}
      </div>
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Anak yang ditampilkan: ${active.name}. Ganti anak`}
        className={cn(
          filterButtonClass,
          "group/switcher w-fit max-w-full pr-2.5 pl-1.5"
        )}
      >
        {content}
        <ChevronDownIcon
          aria-hidden="true"
          className="size-4 shrink-0 text-grayscale-text-body transition-transform group-data-popup-open/switcher:rotate-180"
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent align={align} className="w-auto max-w-80 min-w-60">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Tampilkan data anak</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={value}
            onValueChange={(v) => onValueChange(v as string)}
            className="max-h-76 overflow-y-auto overscroll-contain"
          >
            {students.map((s) => (
              <DropdownMenuRadioItem
                key={s.id}
                value={s.id}
                className="min-h-12"
              >
                <InitialsAvatar initials={s.initials} size="sm" />
                <span className="flex min-w-0 flex-col leading-normal">
                  <span className="truncate font-bold text-grayscale-text-title">
                    {s.name}
                  </span>
                  <span className="text-caption text-grayscale-text-caption">
                    {s.grade}
                  </span>
                </span>
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
        {addStudentTo && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="min-h-12 font-bold text-primary-text-primary"
              render={<Link to={addStudentTo} />}
            >
              <span className="flex size-7 items-center justify-center rounded-full bg-grayscale-surface-subtitle">
                <UserPlusIcon aria-hidden="true" />
              </span>
              Daftarkan anak
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export { StudentSwitcher }
