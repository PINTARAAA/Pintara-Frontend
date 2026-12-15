import { StarIcon } from "lucide-react"

import * as React from "react"

import {
  AttachmentPreview,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components"
import type { AttendanceSession } from "@/types/absensi"
import { RATING_LABELS } from "@/features/absensi/lib"
import { resolveFileUrl } from "@/lib/api"
import { cn } from "@/lib/styles"
import { formatDateTime } from "@/lib/format"

type Attachment = { name: string; url?: string }

function attachmentsOf(session: AttendanceSession): Attachment[] {
  if (session.attachment) return [session.attachment]
  return session.attachments.map((name) => ({ name }))
}

function NotesCard({
  session,
  title = "Catatan & Dokumentasi",
  className,
}: {
  session: AttendanceSession
  title?: string
  className?: string
}) {
  const files = attachmentsOf(session)
  return (
    <Card size="compact" className={className}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p>{session.notes || "Tutor tidak menambahkan catatan."}</p>
        {files.length > 0 && (
          <ul className="flex flex-col gap-ns-m" aria-label="Lampiran">
            {files.map((file) => (
              <li key={file.name}>
                <AttachmentPreview
                  name={file.name}
                  src={file.url ? resolveFileUrl(file.url) : null}
                />
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}

type SessionFact = {
  label: string
  value: React.ReactNode
  grow?: boolean
}

function SessionSummaryCard({
  title,
  badge,
  facts,
  session,
  notesTitle,
  review,
  children,
  className,
}: {
  title: React.ReactNode
  badge?: React.ReactNode
  facts: SessionFact[]
  session?: AttendanceSession
  notesTitle?: string
  review?: AttendanceSession["review"]
  children?: React.ReactNode
  className?: string
}) {
  const files = session ? attachmentsOf(session) : []
  return (
    <Card size="compact" className={cn("gap-ns-l", className)}>
      <div className="flex items-start justify-between gap-ns-m">
        <CardTitle>{title}</CardTitle>
        {badge != null && <div className="shrink-0">{badge}</div>}
      </div>
      <dl className="grid grid-cols-2 gap-ns-m rounded-(--comp-radius-sm) bg-grayscale-surface-subtitle p-ns-m lg:flex lg:gap-ns-l lg:px-ns-l">
        {facts.map((fact, i) => (
          <div
            key={fact.label}
            className={cn(
              "flex min-w-0 flex-col gap-ns-3xs",
              i > 0 &&
                "lg:border-l lg:border-grayscale-border-default lg:pl-ns-l",
              fact.grow ? "lg:flex-1" : "lg:shrink-0"
            )}
          >
            <dt className="text-caption leading-normal text-grayscale-text-subtitle">
              {fact.label}
            </dt>
            <dd className="text-subtitle leading-normal font-bold text-grayscale-text-title">
              {fact.value}
            </dd>
          </div>
        ))}
      </dl>
      {children}
      {session && (
        <div
          className={cn(
            "flex flex-col gap-ns-l",
            review && "lg:grid lg:grid-cols-2 lg:gap-ns-3xl"
          )}
        >
          <section className="flex flex-col gap-ns-s">
            <h4 className="text-subtitle leading-normal font-bold text-grayscale-text-title">
              {notesTitle ?? "Catatan & Dokumentasi"}
            </h4>
            <p className="leading-normal">
              {session.notes || "Tutor tidak menambahkan catatan."}
            </p>
            {files.length > 0 && (
              <ul
                className="flex flex-wrap gap-ns-s pt-ns-2xs"
                aria-label="Lampiran"
              >
                {files.map((file) => (
                  <li key={file.name}>
                    <AttachmentPreview
                      variant="thumbnail"
                      name={file.name}
                      src={file.url ? resolveFileUrl(file.url) : null}
                    />
                  </li>
                ))}
              </ul>
            )}
          </section>
          {review && <ReviewSection review={review} />}
        </div>
      )}
    </Card>
  )
}

function ReviewSection({
  review,
}: {
  review: NonNullable<AttendanceSession["review"]>
}) {
  return (
    <section className="flex flex-col gap-ns-s border-t border-grayscale-border-default pt-ns-l lg:border-t-0 lg:border-l lg:pt-0 lg:pl-ns-3xl">
      <div className="flex flex-col gap-ns-3xs">
        <h4 className="text-subtitle leading-normal font-bold text-grayscale-text-title">
          Ulasan Anda
        </h4>
        <p className="text-caption leading-normal text-grayscale-text-caption">
          Dikirim {formatDateTime(review.submittedAt)}
        </p>
      </div>
      <span
        className="flex gap-ns-2xs"
        role="img"
        aria-label={`${review.rating} dari 5 bintang, ${RATING_LABELS[review.rating - 1]}`}
      >
        {Array.from({ length: 5 }, (_, i) => (
          <StarIcon
            key={i}
            aria-hidden="true"
            strokeWidth={2}
            className={
              i < review.rating
                ? "size-5 fill-warning text-warning"
                : "size-5 text-grayscale-text-body"
            }
          />
        ))}
      </span>
      {review.comment && <p className="leading-normal">{review.comment}</p>}
    </section>
  )
}

export { NotesCard, SessionSummaryCard }
export type { SessionFact }
