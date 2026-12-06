import { useQuery } from "@tanstack/react-query"
import { format } from "date-fns"
import { CalendarCheckIcon } from "lucide-react"
import { Link } from "react-router"

import { ListItem } from "@/components"
import { lessonHistoryQuery } from "@/features/absensi/api"
import { cn } from "@/lib/styles"
import type { Bill } from "@/types/tagihan"

/*
 * Baris "Sesi sudah berjalan" di kartu tagihan: jumlah sesi yang sudah
 * terlaksana (presensi tercatat hadir) dibanding sesi yang ditagih, lalu
 * tautan ke Riwayat Les yang terfilter ke anak dan bulan tagihan. Dari sana
 * tiap sesi bisa dibuka detailnya.
 *
 * Data dari GET /wali/riwayat-les?siswa=…&bulan=YYYY-MM. Respons tagihan
 * belum membawa `studentId`, jadi anak dicocokkan lewat nama dari daftar
 * `students` (lihat .docs/api-docs.md). Panggilan pertama tanpa `siswa`
 * memakai anak pertama; bila tagihan milik anak lain, ambil ulang dengan
 * id anak tsb. Baris disembunyikan bila anak tidak ditemukan atau gagal.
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
  const history = otherStudent ? other.data : base.data
  const pending = base.isPending || (otherStudent && other.isPending)

  if (!pending && (!studentId || !history)) return null

  const billed = bill.items.reduce((sum, item) => sum + item.sessions, 0)
  const upcoming = history?.summary.upcoming ?? 0

  return (
    <ListItem
      className={cn(
        "rounded-(--comp-radius-md) border border-grayscale-border-default px-ns-m",
        className
      )}
      icon={<CalendarCheckIcon />}
      title="Sesi sudah berjalan"
      description={
        pending
          ? "Memuat sesi…"
          : upcoming > 0
            ? `${upcoming} sesi lagi terjadwal · lihat detail sesi`
            : "Lihat detail tiap sesi"
      }
      trailingText={
        history ? `${history.summary.held} dari ${billed} sesi` : undefined
      }
      chevron={!pending}
      render={
        pending || !studentId ? undefined : (
          <Link
            to={`/wali/riwayat?siswa=${encodeURIComponent(studentId)}&bulan=${format(bill.period, "yyyy-MM")}`}
          />
        )
      }
    />
  )
}

export { BillSessions }
