import type * as React from "react"
import {
  useQueryClient,
  type QueryKey,
  type UseQueryResult,
} from "@tanstack/react-query"
import { differenceInMinutes, format, isToday } from "date-fns"
import { id as localeId } from "date-fns/locale"
import { BellIcon, CheckIcon, ChevronRightIcon } from "lucide-react"
import { useNavigate } from "react-router"

import { DetailScreen, Button, DataState, TopAppBarButton } from "@/components"
import {
  DashboardSection,
  ExpandableList,
} from "@/features/dashboard/components"
import { useMarkAllRead } from "@/features/notifikasi/hooks"
import { cn } from "@/lib/styles"
import type { AppNotification, NotificationList } from "@/types/notifikasi"

function formatWhen(date: Date, now = new Date()) {
  const minutes = differenceInMinutes(now, date)
  if (minutes < 1) return "baru saja"
  if (minutes < 60) return `${minutes} menit lalu`
  if (minutes < 180) return `${Math.floor(minutes / 60)} jam lalu`
  if (isToday(date)) return format(date, "HH.mm")
  return format(date, "d MMM", { locale: localeId })
}

function NotificationRow<Kind extends string>({
  notification,
  icon,
  onOpen,
}: {
  notification: AppNotification<Kind>
  icon: React.ReactNode
  onOpen: () => void
}) {
  const when = notification.status ?? formatWhen(notification.createdAt)
  const body = notification.body.replace(/\s·\s/g, ", ").replace(/[.\s]+$/, "")
  return (
    <li className="group/list-item relative after:absolute after:right-0 after:bottom-0 after:left-18 after:h-px after:bg-grayscale-border-disabled last:after:hidden">
      <button
        type="button"
        onClick={onOpen}
        className="flex w-full items-center gap-ns-m bg-grayscale-surface-default px-ns-l py-ns-s text-left outline-none hover:bg-grayscale-surface-subtitle focus-visible:ring-2 focus-visible:ring-primary-border-lighter focus-visible:ring-inset"
      >
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-grayscale-surface-subtitle text-grayscale-text-body [&_svg]:size-5"
        >
          {icon}
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-ns-2xs leading-normal">
          <span className="flex items-center gap-ns-xs text-subtitle font-bold text-grayscale-text-title">
            {!notification.read && (
              <span
                role="img"
                aria-label="Belum dibaca"
                className="size-2 shrink-0 rounded-full bg-primary-surface-default"
              />
            )}
            {notification.title}
          </span>
          <span className="text-caption text-grayscale-text-caption">
            {body}
            <span className="sm:hidden">. {when}</span>
          </span>
        </span>
        <span
          className={cn(
            "hidden shrink-0 text-caption whitespace-nowrap sm:block",
            notification.read
              ? "text-grayscale-text-caption"
              : "font-bold text-grayscale-text-title"
          )}
        >
          {when}
        </span>
        <ChevronRightIcon
          aria-hidden="true"
          className="size-5 shrink-0 text-grayscale-text-body"
        />
      </button>
    </li>
  )
}

function NotificationScreen<Kind extends string>({
  query,
  queryKey,
  icons,
  markRead,
  markAllRead,
  emptyDescription,
  desktopPage = false,
  targetOf = (notification) => notification.to,
}: {
  query: UseQueryResult<NotificationList<Kind>>
  queryKey: QueryKey
  icons: Record<Kind, React.ReactNode>
  markRead: (id: string) => Promise<void>
  markAllRead: () => Promise<void>
  emptyDescription: string
  desktopPage?: boolean
  targetOf?: (notification: AppNotification<Kind>) => string
}) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const data = query.data

  const readAll = useMarkAllRead(markAllRead, queryKey)

  const open = async (notification: AppNotification<Kind>) => {
    if (!notification.read) {
      await markRead(notification.id).catch(() => undefined)
      void queryClient.invalidateQueries({ queryKey })
    }
    navigate(targetOf(notification))
  }

  const renderList = (items: AppNotification<Kind>[]) => (
    <ExpandableList
      items={items}
      renderItem={(n) => (
        <NotificationRow
          key={n.id}
          notification={n}
          icon={icons[n.kind] ?? <BellIcon />}
          onOpen={() => void open(n)}
        />
      )}
    />
  )

  const hasUnread = !!data && data.unread.length > 0
  const isEmpty = !!data && data.unread.length + data.read.length === 0

  return (
    <DetailScreen
      title="Notifikasi"
      className="gap-ns-2xl"
      {...(desktopPage && {
        backLabel: null,
        desktopHeader: "page" as const,
        desktopWidth: "wide" as const,
        ...(isEmpty && { className: "gap-ns-2xl lg:flex-1" }),
        desktopHeaderActions: hasUnread ? (
          <Button
            variant="tertiary"
            size="sm"
            onClick={() => readAll.mutate()}
            disabled={readAll.isPending}
          >
            Tandai semua dibaca
          </Button>
        ) : undefined,
      })}
      action={
        hasUnread ? (
          <TopAppBarButton
            variant="plain"
            label="Tandai semua dibaca"
            className={desktopPage ? "lg:hidden" : undefined}
            onClick={() => readAll.mutate()}
            disabled={readAll.isPending}
          >
            <CheckIcon />
          </TopAppBarButton>
        ) : undefined
      }
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat notifikasi…" />
      ) : query.isError ? (
        <DataState
          state="error"
          title="Notifikasi gagal dimuat"
          description="Periksa koneksi Anda, lalu coba lagi."
          action={{ label: "Coba lagi", onClick: () => query.refetch() }}
        />
      ) : data && !isEmpty ? (
        <>
          {data.unread.length > 0 && (
            <DashboardSection
              title={
                <>
                  Baru{" "}
                  <span className="text-caption font-normal text-grayscale-text-caption">
                    {data.unread.length}
                  </span>
                </>
              }
            >
              {renderList(data.unread)}
            </DashboardSection>
          )}
          {data.read.length > 0 && (
            <DashboardSection title="Sebelumnya">
              {renderList(data.read)}
            </DashboardSection>
          )}
        </>
      ) : (
        <div className="flex flex-1 flex-col justify-center">
          <DataState
            state="empty"
            icon={<BellIcon />}
            title="Belum ada notifikasi"
            description={emptyDescription}
          />
        </div>
      )}
    </DetailScreen>
  )
}

export { NotificationScreen }
