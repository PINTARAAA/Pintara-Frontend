import { ClipboardCheckIcon } from "lucide-react"
import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { format } from "date-fns"
import { id as localeId } from "date-fns/locale"
import { Link, useSearchParams } from "react-router"

import {
  DetailScreen,
  StatusBadge,
  DataState,
  FilterBar,
  ListItem,
  StackedProgressBar,
} from "@/components"
import {
  DashboardSection,
  ExpandableList,
} from "@/features/dashboard/components"
import { attendanceStatusQuery } from "@/features/presensi/api"
import { getErrorMessage } from "@/lib/api"
import type { AttendanceStatusOverview, TutorSession } from "@/types/presensi"
import { sessionTitle } from "@/features/presensi/lib"
import { formatDayMonth, formatWeekdayDate, parseMonth } from "@/lib/format"
import { cn } from "@/lib/styles"

const monthKey = (d: Date) => format(d, "yyyy-MM")
const monthLabel = (d: Date) => format(d, "MMMM yyyy", { locale: localeId })
const VERIFIED_PREVIEW = 3

function StatusPresensi() {
  const [params, setParams] = useSearchParams()
  const month = parseMonth(params.get("bulan"))
  const query = useQuery({
    ...attendanceStatusQuery(month),
    placeholderData: keepPreviousData,
  })
  const data = query.data
  const isEmpty = data?.total === 0

  const periodPill = data && (
    <FilterBar
      showClearAll={false}
      sheetTitle="Periode"
      filters={[
        {
          id: "value",
          label: "Periode",
          value: monthKey(data.month),
          defaultValue: monthKey(data.months[0] ?? data.month),
          options: data.months.map((m) => ({
            value: monthKey(m),
            label: monthLabel(m),
          })),
        },
      ]}
      onChange={({ value }) =>
        setParams({ bulan: value as string }, { replace: true })
      }
    />
  )

  return (
    <DetailScreen
      title="Status Presensi"
      desktopHeader="page"
      backLabel="Presensi"
      backTo="/tutor/presensi"
      desktopWidth="wide"
      desktopHeaderActions={periodPill}
      className={cn("gap-ns-2xl lg:pt-ns-3xl", isEmpty && "lg:flex-1")}
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat status presensi…" />
      ) : query.isError ? (
        <DataState
          state="error"
          title="Status presensi gagal dimuat"
          description={getErrorMessage(query.error)}
          action={{ label: "Coba lagi", onClick: () => query.refetch() }}
        />
      ) : data ? (
        <div
          aria-busy={query.isPlaceholderData}
          className={cn(
            "flex flex-1 flex-col gap-ns-2xl transition-opacity",
            query.isPlaceholderData && "opacity-60"
          )}
        >
          <div className="flex lg:hidden">{periodPill}</div>

          {isEmpty ? (
            <div className="flex flex-col lg:flex-1 lg:justify-center">
              <DataState
                state="empty"
                icon={<ClipboardCheckIcon />}
                title="Belum ada presensi"
                description={`Presensi ${monthLabel(data.month)} akan muncul setelah Anda mengisi sesi pertama.`}
              />
            </div>
          ) : (
            <StatusContent data={data} />
          )}
        </div>
      ) : null}
    </DetailScreen>
  )
}

type AttentionItem = {
  session: TutorSession
  status: "keberatan" | "belum_dikumpulkan" | "belum_divalidasi"
}

function StatusContent({ data }: { data: AttendanceStatusOverview }) {
  const collected = data.total - data.notCollected.length

  const attention: AttentionItem[] = [
    ...data.disputed.map((session) => ({
      session,
      status: "keberatan" as const,
    })),
    ...data.notCollected.map((session) => ({
      session,
      status: "belum_dikumpulkan" as const,
    })),
    ...data.waiting.map((session) => ({
      session,
      status: "belum_divalidasi" as const,
    })),
  ]

  return (
    <div className="flex flex-col gap-ns-2xl lg:gap-ns-3xl">
      <section
        aria-label="Ringkasan presensi"
        className="flex flex-col gap-ns-l rounded-(--comp-radius-md) border border-grayscale-border-default bg-grayscale-surface-default p-ns-l lg:grid lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:items-center lg:gap-ns-4xl lg:px-ns-2xl lg:py-ns-xl"
      >
        <div className="flex flex-col gap-ns-xs leading-normal">
          <p className="text-body font-bold text-grayscale-text-title lg:text-headline">
            {collected} dari {data.total} presensi terkumpul
          </p>
          <p className="text-caption text-grayscale-text-caption lg:text-subtitle">
            {data.verified.length} sudah masuk perhitungan honor
          </p>
        </div>
        <StackedProgressBar
          total={data.total}
          showLegend
          remainderLabel="Belum dikumpulkan"
          segments={[
            {
              label: "Terverifikasi",
              value: data.verified.length,
              tone: "success",
            },
            {
              label: "Menunggu wali",
              value: data.waiting.length,
              tone: "warning",
            },
            { label: "Keberatan", value: data.disputed.length, tone: "error" },
          ]}
        />
      </section>

      {attention.length > 0 && (
        <DashboardSection title="Perlu perhatian">
          <ExpandableList
            key={monthKey(data.month)}
            items={attention}
            renderItem={({ session: s, status }) => (
              <ListItem
                key={s.id}
                icon={<ClipboardCheckIcon />}
                title={sessionTitle(s)}
                description={attentionNote(s, status)}
                badge={
                  <span className="flex items-center gap-ns-l">
                    <StatusBadge category="presensi" status={status} />
                    {status === "belum_dikumpulkan" && (
                      <span className="hidden text-subtitle font-bold text-primary-text-primary lg:inline">
                        Isi presensi
                      </span>
                    )}
                  </span>
                }
                chevron
                render={
                  <Link
                    to={
                      status === "belum_dikumpulkan"
                        ? `/tutor/presensi/${s.id}`
                        : `/tutor/presensi/status/${s.id}`
                    }
                  />
                }
              />
            )}
          />
        </DashboardSection>
      )}

      {data.verified.length > 0 && (
        <DashboardSection title="Terverifikasi">
          <ExpandableList
            key={monthKey(data.month)}
            preview={VERIFIED_PREVIEW}
            items={data.verified}
            renderItem={(s) => (
              <ListItem
                key={s.id}
                icon={<ClipboardCheckIcon />}
                title={sessionTitle(s)}
                description={formatWeekdayDate(s.start)}
                chevron
                render={<Link to={`/tutor/presensi/status/${s.id}`} />}
              />
            )}
          />
        </DashboardSection>
      )}
    </div>
  )
}

function attentionNote(s: TutorSession, status: AttentionItem["status"]) {
  const day = formatWeekdayDate(s.start)
  if (status === "keberatan")
    return `${day}, "${shorten(s.record?.objection?.reason ?? "")}"`
  if (status === "belum_dikumpulkan") return day
  if (s.record?.held === false) return `${day}, tidak terlaksana`
  return `${day}, diisi ${formatDayMonth(s.record!.submittedAt)}, ${format(s.record!.submittedAt, "HH.mm")}`
}

function shorten(text: string, words = 5) {
  const parts = text.replace(/[.”"]+$/, "").split(/\s+/)
  return parts.length > words
    ? `${parts
        .slice(0, words)
        .join(" ")
        .replace(/[,;:]$/, "")}…`
    : parts.join(" ")
}

export { StatusPresensi }
