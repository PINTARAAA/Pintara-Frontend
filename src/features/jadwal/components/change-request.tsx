import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Timeline,
  TimelineItem,
} from "@/components"
import type * as React from "react"

import type { ChangeRequest, ChangeRole } from "@/types/jadwal"
import { counterpartOf, formatScope } from "@/features/jadwal/lib"
import { formatDateTime, formatTimeSlot } from "@/lib/format"
import { cn } from "@/lib/styles"
import { WEEKDAYS } from "@/lib/constants"

function ChangeSummaryCard({
  request,
  reasonLabel,
  className,
}: {
  request: ChangeRequest
  reasonLabel?: string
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
        <dl className="grid grid-cols-1 gap-x-ns-2xl gap-y-ns-m sm:grid-cols-3">
          <SummaryItem label="Dari">
            {slot(request.from.weekday, request.from.startTime)}
          </SummaryItem>
          <SummaryItem label="Menjadi">
            {slot(request.to.weekday, request.to.startTime)}
          </SummaryItem>
          <SummaryItem label="Berlaku">{formatScope(request)}</SummaryItem>
          {reasonLabel && (
            <SummaryItem
              label={reasonLabel}
              className="border-t border-grayscale-border-default pt-ns-m sm:col-span-3"
            >
              <span className="font-normal whitespace-pre-line">
                {request.reason}
              </span>
            </SummaryItem>
          )}
        </dl>
      </CardContent>
    </Card>
  )
}

function SummaryItem({
  label,
  className,
  children,
}: {
  label: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className={cn("flex flex-col gap-ns-2xs leading-normal", className)}>
      <dt className="text-caption text-grayscale-text-caption">{label}</dt>
      <dd className="text-subtitle font-bold text-grayscale-text-title">
        {children}
      </dd>
    </div>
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
