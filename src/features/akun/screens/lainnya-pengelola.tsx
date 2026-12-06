import { useQuery } from "@tanstack/react-query"
import { BellIcon } from "lucide-react"
import { Link } from "react-router"

import { TabScreen, DataState, ListItem } from "@/components"
import { pengelolaMenuQuery } from "@/features/akun/api"
import {
  LogoutItem,
  SecuritySection,
  AccountProfile,
  OwnProfilePhoto,
  ThemeSetting,
} from "@/features/akun/components"
import { NotificationSettingsPanel } from "@/features/pengaturan-notifikasi"

import {
  DashboardList,
  NotificationButton,
} from "@/features/dashboard/components"

import { usePengelolaUnreadNotifications } from "@/features/notifikasi/api"

/*
 * P1 · Menu Lainnya (pengelola) · Figma "Lainnya / Pengelola"
 *
 * Satu kolom: Profil (avatar 48px, nama, Pengelola LBB · email) →
 * Notifikasi (pengaturan inline + Riwayat) → Tampilan (Theme option) →
 * Keamanan → Keluar. Pengaturan notifikasi ditanam di sini; halaman daftar
 * terpisah dialihkan ke sini.
 */
function LainnyaPengelola() {
  const query = useQuery(pengelolaMenuQuery())
  const data = query.data
  const unread = usePengelolaUnreadNotifications()

  return (
    <TabScreen
      title="Lainnya"
      action={<NotificationButton to="/pengelola/notifikasi" unread={unread} />}
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat menu…" />
      ) : query.isError ? (
        <DataState
          state="error"
          title="Menu gagal dimuat"
          description="Periksa koneksi Anda, lalu coba lagi."
          action={{ label: "Coba lagi", onClick: () => query.refetch() }}
        />
      ) : data ? (
        <div className="flex w-full max-w-[48rem] flex-col gap-ns-2xl lg:mx-auto">
          <AccountProfile
            size="compact"
            name={data.name}
            initials={data.initials}
            avatarUrl={data.avatarUrl}
            avatarSlot={
              <OwnProfilePhoto
                name={data.name}
                initials={data.initials}
                avatarUrl={data.avatarUrl}
                className="size-12"
              />
            }
            role={data.role}
            email={data.email}
          />

          <NotificationSettingsPanel />

          <DashboardList>
            <ListItem
              icon={<BellIcon />}
              title="Riwayat Notifikasi"
              description={
                data.failedNotifications > 0
                  ? `${data.failedNotifications} gagal terkirim`
                  : "Semua terkirim"
              }
              chevron
              render={<Link to="/pengelola/riwayat-notifikasi" />}
            />
          </DashboardList>

          <ThemeSetting />

          <SecuritySection />

          <LogoutItem description="Anda perlu masuk lagi dengan email/username dan password untuk mengelola data LBB." />
        </div>
      ) : null}
    </TabScreen>
  )
}

export { LainnyaPengelola }
