import type * as React from "react"
import {
  useMutation,
  useQueryClient,
  type QueryKey,
  type UseQueryResult,
} from "@tanstack/react-query"
import { differenceInMinutes, format, isToday } from "date-fns"
import { id as localeId } from "date-fns/locale"
import { BellIcon, CheckIcon } from "lucide-react"
import { useNavigate } from "react-router"

import {
  DetailScreen,
  Button,
  DataState,
  ListItem,
  toast,
  TopAppBarButton,
} from "@/components"
import {
  DashboardSection,
  ExpandableList,
} from "@/features/dashboard/components"
import type {
  AppNotification,
  NotificationList,
} from "@/types/notifikasi"

/*
 * Kerangka layar Notifikasi (W9 · T7)
 *
 * "Baru" (belum dibaca) dan "Sebelumnya" (sudah dibaca), masing-masing
 * List item dengan ikon sesuai jenis + chevron. Mengetuk notifikasi
 * menandainya dibaca lalu membuka layar terkait. Tiap bagian menampilkan 5
 * notifikasi pertama + "Lihat selengkapnya" agar daftar tetap ringkas. Tombol centang di top app
 * bar menandai semua dibaca (tampil bila ada yang baru).
 *
 * `desktopPage` (W9 · wali, T7 · tutor, P14 · pengelola, Figma "Notifikasi / …
 * (Desktop)"): Page header tanpa tautan kembali (Notifikasi ada di sidebar),
 * "Tandai semua dibaca" sebagai tombol teks di kanan header, daftar selebar
 * 768px. Kosong ("- Kosong (Desktop)"): kartu Data state 480px di tengah
 * area konten, horizontal dan vertikal.
 * Tanpa `desktopPage` tampilan desktop memakai Top app bar.
 */

/* "2 jam lalu" · "12 menit lalu" · "08.00" (hari ini) · "8 Okt" */
function formatWhen(date: Date, now = new Date()) {
  const minutes = differenceInMinutes(now, date)
  if (minutes < 1) return "baru saja"
  if (minutes < 60) return `${minutes} menit lalu`
  if (minutes < 180) return `${Math.floor(minutes / 60)} jam lalu`
  if (isToday(date)) return format(date, "HH.mm")
  return format(date, "d MMM", { locale: localeId })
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
  /* Key yang di-invalidate setelah status baca berubah */
  queryKey: QueryKey
  icons: Record<Kind, React.ReactNode>
  markRead: (id: string) => Promise<void>
  markAllRead: () => Promise<void>
  emptyDescription: string
  desktopPage?: boolean
  /* Tujuan saat notifikasi dibuka; bawaan `to` dari BE */
  targetOf?: (notification: AppNotification<Kind>) => string
}) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const data = query.data

  const readAll = useMutation({
    mutationFn: markAllRead,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey })
      toast.success("Semua notifikasi ditandai dibaca")
    },
  })

  const open = async (notification: AppNotification<Kind>) => {
    if (!notification.read) {
      /*
       * 404 bila notifikasi sudah tidak ada (temuan #38); tujuan tetap
       * dibuka, daftar disegarkan agar baris usang hilang.
       */
      await markRead(notification.id).catch(() => undefined)
      void queryClient.invalidateQueries({ queryKey })
    }
    navigate(targetOf(notification))
  }

  const renderList = (items: AppNotification<Kind>[]) => (
    <ExpandableList
      items={items}
      renderItem={(n) => (
        <ListItem
          key={n.id}
          /* Cadangan bila BE kelak menambah jenis di luar daftar ikon peran ini */
          icon={icons[n.kind] ?? <BellIcon />}
          title={n.title}
          description={`${n.body} · ${n.status ?? formatWhen(n.createdAt)}`}
          chevron
          render={<button type="button" onClick={() => void open(n)} />}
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
        /* Kosong: isi mengisi sisa halaman agar kartu tepat di tengah */
        ...(isEmpty && {
          desktopWidth: "wide" as const,
          className: "gap-ns-2xl lg:flex-1",
        }),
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
            /* Desktop (desktopPage): diganti tombol teks di Page header */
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
            <DashboardSection title="Baru">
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
