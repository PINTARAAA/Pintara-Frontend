import * as React from "react"
import { format } from "date-fns"
import { CalendarIcon, CircleCheckIcon, ClockIcon } from "lucide-react"
import { Link } from "react-router"

import { Button } from "@/components/ui/button"
import { nextSessionStart } from "@/lib/data/jadwal"
import { formatDate, formatWeekdayDate } from "@/lib/format"
import { cn } from "@/lib/styles"
import type { Routine } from "@/types/jadwal"
import type { Registration } from "@/types/pendaftaran"

/*
 * Empty state Jadwal Les (wali) · Figma PINTARA → UI Screen → Wali Murid →
 * W4 · "Jadwal Les / Kosong" dan "Jadwal Les / Kosong - Minggu ini".
 */

type StepState = "done" | "current" | "upcoming"
type Step = {
  title: string
  caption: string
  state: StepState
  icon: React.ReactNode
}

/* Tiga langkah menuju jadwal les, dari status pendaftaran terbaru */
function registrationSteps(registration: Registration): Step[] {
  const verified = registration.stage !== "menunggu_verifikasi"
  const matched = registration.match != null
  return [
    {
      title: "Pendaftaran diterima",
      caption:
        verified && registration.verifiedAt
          ? `Disetujui ${formatDate(registration.verifiedAt)}`
          : verified
            ? "Sudah diverifikasi"
            : "Menunggu verifikasi Pengelola LBB",
      state: verified ? "done" : "current",
      icon: verified ? <CircleCheckIcon /> : <ClockIcon />,
    },
    {
      title: "Pencocokan tutor",
      caption: matched
        ? `Tutor: ${registration.match!.tutorName}`
        : verified
          ? "Sedang diproses Pengelola LBB"
          : "Setelah pendaftaran diverifikasi",
      state: matched ? "done" : verified ? "current" : "upcoming",
      icon: matched ? <CircleCheckIcon /> : <ClockIcon />,
    },
    {
      title: "Jadwal les diatur",
      caption: matched
        ? "Menunggu jadwal dari Pengelola LBB"
        : "Setelah tutor menerima penawaran",
      state: matched ? "current" : "upcoming",
      icon: <CalendarIcon />,
    },
  ]
}

function ProgressStep({ step }: { step: Step }) {
  return (
    <li className="flex items-center gap-ns-m">
      <span
        aria-hidden="true"
        className={cn(
          "flex size-8 shrink-0 items-center justify-center rounded-full [&_svg]:size-4.5",
          step.state === "done" && "bg-success-subtle text-success",
          step.state === "current" &&
            "bg-primary-surface-subtitle text-primary-surface-default",
          step.state === "upcoming" &&
            "border border-grayscale-border-default bg-grayscale-surface-default text-grayscale-text-caption"
        )}
      >
        {step.icon}
      </span>
      <div className="flex min-w-0 flex-col gap-ns-2xs text-left">
        <p
          className={cn(
            "text-subtitle leading-normal",
            step.state === "upcoming"
              ? "text-grayscale-text-caption"
              : "font-bold text-grayscale-text-title"
          )}
        >
          {step.title}
          <span className="sr-only">
            {step.state === "done"
              ? " (selesai)"
              : step.state === "current"
                ? " (sedang berjalan)"
                : ""}
          </span>
        </p>
        <p
          className={cn(
            "text-caption leading-normal",
            step.state === "current"
              ? "text-primary-text-primary"
              : "text-grayscale-text-caption"
          )}
        >
          {step.caption}
        </p>
      </div>
    </li>
  )
}

/*
 * "Jadwal Les / Kosong": anak belum punya jadwal rutin. Satu kartu berisi
 * ikon Calendar di lingkaran 64px, judul + deskripsi, progres 3 langkah dari
 * status pendaftaran (bila ada), dan tombol Secondary ke status pendaftaran.
 * Desktop: kartu selebar kolom konten, isi di tengah maks 440px, tombol
 * tidak selebar penuh.
 */
function NoScheduleCard({
  studentName,
  registration,
}: {
  studentName: string
  /* Pendaftaran milik anak ini (berjalan, atau ditolak); null bila tidak ada */
  registration: Registration | null
}) {
  const steps =
    registration && registration.stage !== "ditolak"
      ? registrationSteps(registration)
      : null

  return (
    <section
      aria-labelledby="jadwal-kosong-title"
      className="flex flex-col items-center rounded-(--comp-radius-md) border border-grayscale-border-default bg-grayscale-surface-default px-ns-l py-ns-2xl lg:py-ns-4xl"
    >
      <div className="flex w-full max-w-110 flex-col items-center gap-ns-2xl text-center">
        <div className="flex flex-col items-center gap-ns-l">
          <span
            aria-hidden="true"
            className="flex size-16 items-center justify-center rounded-full bg-primary-surface-subtitle text-primary-surface-default [&_svg]:size-7"
          >
            <CalendarIcon />
          </span>
          <div className="flex flex-col gap-ns-s">
            <h2
              id="jadwal-kosong-title"
              className="text-body leading-normal font-bold text-grayscale-text-title"
            >
              Belum ada jadwal les
            </h2>
            <p className="text-subtitle leading-normal text-grayscale-text-subtitle">
              Jadwal {studentName} akan tampil di sini setelah Pengelola LBB
              mencocokkan tutor dan mengatur jadwal les.
            </p>
          </div>
        </div>

        {steps && (
          <ol
            aria-label="Progres menuju jadwal les"
            className="flex w-full flex-col gap-ns-m rounded-(--comp-radius-sm) bg-grayscale-surface-subtitle p-ns-l"
          >
            {steps.map((step) => (
              <ProgressStep key={step.title} step={step} />
            ))}
          </ol>
        )}

        {/* Tanpa `id` halaman status membuka pendaftaran terbaru wali, yang bisa milik anak lain */}
        {registration && (
          <Button
            variant="secondary"
            className="w-full lg:w-auto"
            nativeButton={false}
            render={
              <Link
                to={`/wali/pendaftaran/status?id=${encodeURIComponent(registration.id)}`}
              />
            }
          >
            Lihat status pendaftaran
          </Button>
        )}
      </div>
    </section>
  )
}

type NextSession = { subject: string; start: Date }

/*
 * Perkiraan sesi terdekat setelah minggu yang ditampilkan, dari jadwal rutin.
 * `weekEnd` dari BE eksklusif (00.00 hari ke-8), jadi hari itu masih dihitung.
 * Hanya cadangan: sesi yang dipindah "sekali" tidak terlihat di jadwal rutin.
 */
function nextSessionAfter(routines: Routine[], weekEnd: Date) {
  const after = new Date(weekEnd.getTime() - 1)
  return routines
    .map((routine) => ({
      subject: routine.subject,
      start: nextSessionStart(routine.weekday, routine.startTime, after),
    }))
    .sort((a, b) => a.start.getTime() - b.start.getTime())[0]
}

/*
 * "Jadwal Les / Kosong - Minggu ini": ada jadwal rutin tapi tidak ada sesi
 * minggu ini. Kartu ringkas: ikon 22px di lingkaran 44px + "Les berikutnya".
 */
function NoSessionThisWeek({
  routines,
  weekEnd,
  nextSession,
}: {
  routines: Routine[]
  weekEnd: Date
  /*
   * Sesi nyata berikutnya dari BE. `undefined` = masih dimuat (baris
   * disembunyikan); `null` = tidak tersedia, pakai perkiraan dari rutin.
   */
  nextSession?: NextSession | null
}) {
  const next =
    nextSession === undefined
      ? undefined
      : (nextSession ?? nextSessionAfter(routines, weekEnd))
  return (
    <div className="flex items-center gap-ns-m rounded-(--comp-radius-md) border border-grayscale-border-default bg-grayscale-surface-default p-ns-l">
      <span
        aria-hidden="true"
        className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary-surface-subtitle text-primary-surface-default [&_svg]:size-5.5"
      >
        <CalendarIcon />
      </span>
      <div className="flex min-w-0 flex-col gap-ns-2xs">
        <p className="text-subtitle leading-normal font-bold text-grayscale-text-title">
          Tidak ada les minggu ini
        </p>
        {next && (
          <p className="text-caption leading-normal text-grayscale-text-subtitle">
            Les berikutnya: {next.subject} · {formatWeekdayDate(next.start)},{" "}
            {format(next.start, "HH.mm")}
          </p>
        )}
      </div>
    </div>
  )
}

export { NoScheduleCard, NoSessionThisWeek }
