import { Link } from "react-router"

import {
  Button,
  StatusBadge,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components"
import { useExpandable } from "@/hooks"
import { formatShortWeekdayDate } from "@/lib/format"
import type { AttendanceSession } from "@/types/absensi"

const PREVIEW = 5

function RiwayatTable({
  items,
  showStudent,
}: {
  items: AttendanceSession[]
  showStudent: boolean
}) {
  const list = useExpandable(items, PREVIEW)

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Tanggal</TableHead>
            <TableHead>Mapel</TableHead>
            {showStudent && <TableHead>Siswa</TableHead>}
            <TableHead>Topik</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {list.visible.map((session) => (
            <TableRow key={session.id} className="relative">
              <TableCell className="font-bold text-grayscale-text-title">
                <Link
                  to={`/wali/absensi/${session.id}`}
                  className="outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-primary-border-lighter focus-visible:after:ring-inset"
                >
                  {formatShortWeekdayDate(session.start)}
                </Link>
              </TableCell>
              <TableCell>{session.subject}</TableCell>
              {showStudent && (
                <TableCell>{session.studentName.split(" ")[0]}</TableCell>
              )}
              <TableCell className="max-w-56 truncate">
                {session.topic}
              </TableCell>
              <TableCell>
                <StatusBadge category="presensi" status={session.status} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {list.hidden > 0 && (
        <Button
          variant="tertiary"
          size="sm"
          className="-mt-ns-2xs w-fit self-center"
          aria-expanded={list.expanded}
          onClick={list.toggle}
        >
          {list.expanded
            ? "Ringkas"
            : `Lihat selengkapnya (${list.hidden} lainnya)`}
        </Button>
      )}
    </>
  )
}

export { RiwayatTable }
