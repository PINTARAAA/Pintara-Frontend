import { Badge, StatusBadge } from "@/components"
import { DISPLAY_STATUS_LABEL, displayStatusOf } from "@/features/absensi/lib"
import type { AttendanceSession } from "@/types/absensi"

function SessionStatusBadge({ session }: { session: AttendanceSession }) {
  const status = displayStatusOf(session)
  if (status === "terjadwal" || status === "tidak_terlaksana") {
    return <Badge tone="neutral">{DISPLAY_STATUS_LABEL[status]}</Badge>
  }
  return <StatusBadge category="presensi" status={status} />
}

export { SessionStatusBadge }
