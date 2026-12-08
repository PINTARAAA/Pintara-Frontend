import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Timeline,
  TimelineItem,
} from "@/components"
import { formatTimeSlot, WEEKDAYS } from "@/lib/data/jadwal"
import type { ChangeRequest, ChangeRole } from "@/types/jadwal"
import { counterpartOf, formatScope } from "@/features/jadwal/lib"
import { SummaryRow } from "@/features/pendaftaran/components"
import { formatDateTime } from "@/lib/format"
import { cn } from "@/lib/styles"

function ChangeSummaryCard({
  request,
  className,
}: {
  request: ChangeRequest
  className?: string
}) {
  const slot = (weekday: number, time: string) =>
    `${WEEKDAYS[weekday]}, ${formatTimeSlot(time, request.durationMinutes)}`

  return (
    <Card size="compact" className={cn("w-full text-left", className)}>
      <CardHeader>
        <CardTitle>Ringkasan pengajuan</CardTitle>
      </CardHeader>
      <CardContent>
        <dl className="flex flex-col gap-ns-m">
          <SummaryRow label="Dari" labelClassName="w-[104px]">
            {slot(request.from.weekday, request.from.startTime)}
          </SummaryRow>
          <SummaryRow label="Menjadi" labelClassName="w-[104px]">
            {slot(request.to.weekday, request.to.startTime)}
          </SummaryRow>
          <SummaryRow label="Berlaku" labelClassName="w-[104px]">
            {formatScope(request)}
          </SummaryRow>
        </dl>
      </CardContent>
    </Card>
  )
}

const ROLE_NAME: Record<ChangeRole, string> = { wali: "wali", tutor: "tutor" }

function ChangeProgressCard({
  request,
  viewer,
  className,
}: {
  request: ChangeRequest
  viewer: ChangeRole
  className?: string
}) {
  const { status } = request
  const counterpart = counterpartOf(request)
  const who = (role: ChangeRole) => (role === viewer ? "Anda" : ROLE_NAME[role])
  const step = {
    ditinjau_pengelola: 1,
    konfirmasi_tutor: 2,
    konfirmasi_wali: 2,
    disetujui: 4,
    ditolak: 1,
  }[status]
  const stateOf = (index: number) =>
    index < step ? "done" : index === step ? "current" : "upcoming"
  const rejectedByCounterpart =
    status === "ditolak" && request.confirmations[counterpart] !== null
  const confirmedAt = request.confirmations[counterpart]

  return (
    <Card size="compact" className={cn("w-full text-left", className)}>
      <CardHeader>
        <CardTitle>Progres pengajuan</CardTitle>
      </CardHeader>
      <CardContent>
        <Timeline aria-label="Progres pengajuan">
          <TimelineItem
            state="done"
            title={`Diajukan ${who(request.initiatedByRole)}`}
            timestamp={formatDateTime(request.submittedAt)}
          />
          {status === "ditolak" ? (
            <>
              {rejectedByCounterpart && (
                <TimelineItem
                  state="done"
                  title="Disetujui Pengelola LBB"
                  timestamp={
                    request.reviewedAt
                      ? formatDateTime(request.reviewedAt)
                      : undefined
                  }
                />
              )}
              <TimelineItem
                state="rejected"
                title={
                  rejectedByCounterpart
                    ? `Ditolak ${who(counterpart)}`
                    : "Ditolak Pengelola LBB"
                }
                description={
                  request.decisionNote
                    ? `“${request.decisionNote}” Jadwal lama tetap berlaku.`
                    : "Jadwal lama tetap berlaku."
                }
                timestamp={
                  rejectedByCounterpart && confirmedAt
                    ? formatDateTime(confirmedAt)
                    : undefined
                }
              />
            </>
          ) : (
            <>
              <TimelineItem
                state={stateOf(1)}
                title="Ditinjau Pengelola LBB"
                timestamp={
                  request.reviewedAt
                    ? formatDateTime(request.reviewedAt)
                    : undefined
                }
              />
              <TimelineItem
                state={stateOf(2)}
                title={`Konfirmasi ${who(counterpart)}`}
                timestamp={
                  status === "disetujui" && confirmedAt
                    ? formatDateTime(confirmedAt)
                    : undefined
                }
              />
              <TimelineItem state={stateOf(3)} title="Jadwal baru berlaku" />
            </>
          )}
        </Timeline>
      </CardContent>
    </Card>
  )
}

export { ChangeSummaryCard, ChangeProgressCard }
