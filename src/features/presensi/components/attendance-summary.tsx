import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  StatusBadge,
} from "@/components"
import { SummaryRow } from "@/features/pendaftaran/components"
import { formatLongDate, sessionTitle } from "@/features/presensi/lib"
import type { TutorSession } from "@/types/presensi"

function AttendanceSummary({ session }: { session: TutorSession }) {
  const record = session.record
  return (
    <Card size="compact" className="w-full text-left">
      <CardHeader>
        <CardTitle>Ringkasan Presensi</CardTitle>
      </CardHeader>
      <CardContent>
        <dl className="flex flex-col gap-ns-m">
          <SummaryRow label="Sesi" align="between">
            {sessionTitle(session)}
          </SummaryRow>
          <SummaryRow label="Tanggal" align="between">
            {formatLongDate(session.start)}
          </SummaryRow>
          <SummaryRow label="Waktu" align="between">
            {record?.held
              ? `${record.actualStart}–${record.actualEnd}`
              : "Tidak terlaksana"}
          </SummaryRow>
          {!record?.held && (
            <SummaryRow label="Alasan" align="between">
              {record?.cancelReason}
            </SummaryRow>
          )}
          {record && (
            <SummaryRow label="Status" align="between">
              <StatusBadge category="presensi" status={record.validation} />
            </SummaryRow>
          )}
        </dl>
      </CardContent>
    </Card>
  )
}

export { AttendanceSummary }
