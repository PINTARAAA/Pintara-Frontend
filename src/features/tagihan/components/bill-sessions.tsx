import { Collapsible } from "@base-ui/react/collapsible"
import { useQuery } from "@tanstack/react-query"
import {
  CalendarCheckIcon,
  ChevronDownIcon,
  ChevronRightIcon,
} from "lucide-react"
import { Link } from "react-router"

import { StatusBadge } from "@/components"
import { lessonHistoryQuery } from "@/features/absensi/api"
import { formatShortWeekdayDate, formatTimeRange } from "@/lib/format"
import { cn } from "@/lib/styles"
import type { AttendanceSession } from "@/types/absensi"
import type { Bill } from "@/types/tagihan"

/*
 * Akordion "Sesi sudah berjalan" di kartu tagihan. Pemicu: jumlah sesi yang
 * sudah terlaksana (presensi tercatat hadir) dibanding sesi yang ditagih.
 * Panel: daftar sesi bulan tagihan, urut tanggal. Sesi yang sudah lewat
 * membuka Detail Sesi (/wali/riwayat/:id); sesi mendatang hanya ditandai
 * "Terjadwal" karena BE membalas 404 untuk sesi yang presensinya belum diisi.
 *
 * Data dari GET /wali/riwayat-les?siswa=…&bulan=YYYY-MM. Respons tagihan
 * belum membawa `studentId` (TL-17), jadi anak dicocokkan lewat nama dari
 * daftar `students`. Panggilan pertama tanpa `siswa` memakai anak pertama;
 * bila tagihan milik anak lain, ambil ulang dengan id anak tsb. Akordion
 * disembunyikan bila anak tidak ditemukan atau data gagal dimuat.
 */
function BillSessions({ bill, className }: { bill: Bill; className?: string }) {
  const base = useQuery(lessonHistoryQuery(undefined, bill.period))
  const studentId = base.data?.students.find(
    (student) => student.name === bill.studentName
  )?.id
  const otherStudent = !!studentId && studentId !== base.data?.studentId
  const other = useQuery({
    ...lessonHistoryQuery(studentId, bill.period),
    enabled: otherStudent,
  })
  const active = otherStudent ? other : base
  const history = active.data
  const pending = base.isPending || (otherStudent && other.isPending)

  if (!pending && (!studentId || !history)) return null

  const billed = bill.items.reduce((sum, item) => sum + item.sessions, 0)
  const upcoming = history?.summary.upcoming ?? 0
  const sessions = [...(history?.sessions ?? [])].sort(
    (a, b) => a.start.getTime() - b.start.getTime()
  )
  const disabled = pending || sessions.length === 0

  return (
    <Collapsible.Root
      disabled={disabled}
      className={cn(
        "overflow-hidden rounded-(--comp-radius-md) border border-grayscale-border-default transition-colors data-open:border-primary-border-default",
        className
      )}
    >
      <Collapsible.Trigger className="group/sessions flex w-full items-center gap-ns-m px-ns-m py-ns-m text-left outline-none focus-visible:ring-2 focus-visible:ring-primary-border-lighter focus-visible:ring-inset enabled:transition-colors enabled:hover:bg-grayscale-surface-subtitle">
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-grayscale-surface-subtitle text-grayscale-text-body [&_svg]:size-5"
        >
          <CalendarCheckIcon />
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-ns-2xs leading-normal">
          <span className="text-subtitle font-bold text-grayscale-text-title">
            Sesi sudah berjalan
          </span>
          <span className="text-caption text-grayscale-text-caption">
            {pending
              ? "Memuat sesi…"
              : upcoming > 0
                ? `${upcoming} sesi lagi terjadwal`
                : "Lihat sesi bulan ini"}
          </span>
        </span>
        {history && (
          <span className="shrink-0 text-subtitle font-bold whitespace-nowrap text-grayscale-text-title">
            {history.summary.held} dari {billed} sesi
          </span>
        )}
        {!disabled && (
          <ChevronDownIcon
            aria-hidden="true"
            className="size-5 shrink-0 text-grayscale-text-body transition-transform group-data-panel-open/sessions:rotate-180"
          />
        )}
      </Collapsible.Trigger>

      <Collapsible.Panel className="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-200 data-ending-style:h-0 data-starting-style:h-0">
        <ul className="flex flex-col border-t border-grayscale-border-default">
          {sessions.map((session) => (
            <SessionRow
              key={session.id}
              session={session}
              now={active.dataUpdatedAt}
            />
          ))}
        </ul>
      </Collapsible.Panel>
    </Collapsible.Root>
  )
}

/*
 * Satu sesi: "Matematika · Jum, 5 Des", jam/topik, badge presensi. `now` =
 * waktu data dimuat (dataUpdatedAt), pembanding sesi mendatang.
 */
function SessionRow({
  session,
  now,
}: {
  session: AttendanceSession
  now: number
}) {
  const scheduled = session.start.getTime() > now
  const title = `${session.subject} · ${formatShortWeekdayDate(session.start)}`
  const description = session.cancelReason
    ? `Tidak terlaksana · ${session.cancelReason}`
    : session.topic || formatTimeRange(session.start, session.end)

  const content = (
    <>
      <span className="flex min-w-0 flex-1 flex-col gap-ns-2xs leading-normal">
        <span className="text-subtitle font-bold text-grayscale-text-title">
          {title}
        </span>
        <span className="truncate text-caption text-grayscale-text-caption">
          {description}
        </span>
      </span>
      {scheduled ? (
        <span className="shrink-0 text-caption font-bold text-grayscale-text-caption">
          Terjadwal
        </span>
      ) : (
        <>
          {!session.cancelReason && (
            <StatusBadge category="presensi" status={session.status} />
          )}
          <ChevronRightIcon
            aria-hidden="true"
            className="size-5 shrink-0 text-grayscale-text-body"
          />
        </>
      )}
    </>
  )

  const row = "flex items-center gap-ns-m py-ns-m pr-ns-m pl-18"
  return (
    <li className="relative after:absolute after:right-0 after:bottom-0 after:left-18 after:h-px after:bg-grayscale-border-disabled last:after:hidden">
      {scheduled ? (
        <div className={row}>{content}</div>
      ) : (
        <Link
          to={`/wali/riwayat/${session.id}`}
          className={cn(
            row,
            "outline-none transition-colors hover:bg-grayscale-surface-subtitle focus-visible:ring-2 focus-visible:ring-primary-border-lighter focus-visible:ring-inset"
          )}
        >
          {content}
        </Link>
      )}
    </li>
  )
}

export { BillSessions }
