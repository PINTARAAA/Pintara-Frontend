import * as React from "react"

import { DataTable, createDataTableColumnHelper } from "@/components"
import { useNotificationFilter } from "@/features/notifikasi/hooks"
import { formatStamp, presentBody, statusText } from "@/features/notifikasi/lib"
import type { AppNotification } from "@/types/notifikasi"

function UnreadDot() {
  return (
    <span
      role="img"
      aria-label="Belum dibaca"
      className="size-2 shrink-0 rounded-full bg-primary-surface-default"
    />
  )
}

function NotificationTable<Kind extends string>({
  items,
  kindLabels,
  onOpen,
  renderListItem,
}: {
  items: AppNotification<Kind>[]
  kindLabels: Record<Kind, string>
  onOpen: (notification: AppNotification<Kind>) => void
  renderListItem: (notification: AppNotification<Kind>) => React.ReactNode
}) {
  const filter = useNotificationFilter(items, kindLabels)
  const column = React.useMemo(
    () => createDataTableColumnHelper<AppNotification<Kind>>(),
    []
  )

  const columns = React.useMemo(
    () =>
      column.columns([
        column.accessor("title", {
          header: "Notifikasi",
          enableSorting: false,
          cell: ({ row }) => {
            const n = row.original
            return (
              <button
                type="button"
                onClick={() => onOpen(n)}
                className="flex max-w-xl flex-col gap-ns-2xs text-left leading-normal outline-none hover:underline focus-visible:underline"
              >
                <span className="flex items-center gap-ns-xs font-bold text-grayscale-text-title">
                  {!n.read && <UnreadDot />}
                  {n.title}
                </span>
                <span className="text-caption text-grayscale-text-caption">
                  {presentBody(n.body)}
                </span>
                {n.status && (
                  <span className="text-caption font-bold text-grayscale-text-caption">
                    {statusText(n.status)}
                  </span>
                )}
              </button>
            )
          },
        }),
        column.accessor((n) => kindLabels[n.kind] ?? n.kind, {
          id: "kind",
          header: "Jenis",
          enableSorting: false,
        }),
        column.accessor((n) => n.createdAt.getTime(), {
          id: "when",
          header: "Waktu",
          enableSorting: false,
          cell: ({ row }) => formatStamp(row.original.createdAt),
        }),
      ]),
    [column, kindLabels, onOpen]
  )

  return (
    <DataTable
      columns={columns}
      data={filter.filtered}
      getRowId={(n) => n.id}
      searchValue={filter.query}
      onSearchChange={filter.setQuery}
      searchPlaceholder="Cari notifikasi"
      filters={filter.filters}
      filterValues={filter.values}
      onFilterChange={filter.setValues}
      filterTitle="Filter notifikasi"
      manualPagination={false}
      manualSorting={false}
      defaultPageSize={10}
      pageSizeOptions={[10, 20, 30]}
      itemLabel="notifikasi"
      emptyTitle="Tidak ada notifikasi yang cocok"
      emptyDescription="Ubah kata kunci atau filter untuk melihat notifikasi lain."
      renderListItem={renderListItem}
    />
  )
}

export { NotificationTable }
