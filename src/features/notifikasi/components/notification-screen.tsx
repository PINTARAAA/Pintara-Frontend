import {
  useQueryClient,
  type QueryKey,
  type UseQueryResult,
} from "@tanstack/react-query"
import * as React from "react"
import { BellIcon, CheckIcon, ChevronRightIcon } from "lucide-react"
import { useNavigate } from "react-router"

import {
  DetailScreen,
  Button,
  DataState,
  Tabs,
  TabsContent,
  TabsCount,
  TabsList,
  TabsTrigger,
  TopAppBarButton,
} from "@/components"
import { DashboardList } from "@/features/dashboard/components"
import { NotificationTable } from "@/features/notifikasi/components/notification-table"
import { formatWhen, presentBody, statusText } from "@/features/notifikasi/lib"
import { useMarkAllRead } from "@/features/notifikasi/hooks"
import { cn } from "@/lib/styles"
import type { AppNotification, NotificationList } from "@/types/notifikasi"

function NotificationRow<Kind extends string>({
  notification,
  icon,
  onOpen,
}: {
  notification: AppNotification<Kind>
  icon: React.ReactNode
  onOpen: () => void
}) {
  const when = formatWhen(notification.createdAt)
  const body = presentBody(notification.body)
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
          <span className="line-clamp-2 text-caption text-grayscale-text-caption">
            {body}
          </span>
          {notification.status && (
            <span className="text-caption font-bold text-grayscale-text-caption">
              {statusText(notification.status)}
            </span>
          )}
          <span className="text-caption text-grayscale-text-caption sm:hidden">
            {when}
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
  kindLabels,
  markRead,
  markAllRead,
  emptyDescription,
  desktopPage = false,
  targetOf = (notification) => notification.to,
}: {
  query: UseQueryResult<NotificationList<Kind>>
  queryKey: QueryKey
  icons: Record<Kind, React.ReactNode>
  kindLabels: Record<Kind, string>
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

  const renderRow = (n: AppNotification<Kind>) => (
    <NotificationRow
      key={n.id}
      notification={n}
      icon={icons[n.kind] ?? <BellIcon />}
      onOpen={() => void open(n)}
    />
  )

  const [tab, setTab] = React.useState<"belum-dibaca" | "semua" | null>(null)

  const hasUnread = !!data && data.unread.length > 0
  const isEmpty = !!data && data.unread.length + data.read.length === 0

  const showTabs = !!data && !isEmpty

  return (
    <Tabs
      value={tab ?? (hasUnread ? "belum-dibaca" : "semua")}
      onValueChange={(value) => setTab(value as "belum-dibaca" | "semua")}
      className="contents"
    >
      <DetailScreen
        title="Notifikasi"
        subheader={
          showTabs ? (
            <TabsList className="w-full border-b border-grayscale-border-default *:-mb-px lg:w-100">
              <TabsTrigger value="belum-dibaca">
                Belum dibaca
                {hasUnread && <TabsCount>{data.unread.length}</TabsCount>}
              </TabsTrigger>
              <TabsTrigger value="semua">Semua</TabsTrigger>
            </TabsList>
          ) : undefined
        }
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
            <TabsContent value="belum-dibaca" className="flex flex-col">
              {hasUnread ? (
                <DashboardList>{data.unread.map(renderRow)}</DashboardList>
              ) : (
                <DataState
                  state="empty"
                  icon={<CheckIcon />}
                  title="Semua notifikasi sudah dibaca"
                  description="Notifikasi baru akan muncul di sini."
                />
              )}
            </TabsContent>

            <TabsContent value="semua" className="flex flex-col">
              <div className="flex flex-col gap-ns-xs">
                <p className="text-caption leading-normal text-grayscale-text-caption">
                  {data.unread.length + data.read.length} notifikasi, termasuk
                  yang sudah dibaca.
                </p>
                <NotificationTable
                  items={[...data.unread, ...data.read].sort(
                    (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
                  )}
                  kindLabels={kindLabels}
                  onOpen={(n) => void open(n)}
                  renderListItem={renderRow}
                />
              </div>
            </TabsContent>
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
    </Tabs>
  )
}

export { NotificationScreen }
