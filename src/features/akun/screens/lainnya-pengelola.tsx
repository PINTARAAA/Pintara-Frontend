import { useQuery } from "@tanstack/react-query"
import {
  BellIcon,
  BookOpenIcon,
  ClipboardCheckIcon,
  GraduationCapIcon,
  LockIcon,
  ReceiptIcon,
  UsersIcon,
} from "lucide-react"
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
  DashboardSection,
  NotificationButton,
} from "@/features/dashboard/components"

import { usePengelolaUnreadNotifications } from "@/features/notifikasi/hooks"

function LainnyaPengelola() {
  const query = useQuery(pengelolaMenuQuery())
  const data = query.data
  const unread = usePengelolaUnreadNotifications()

  return (
    <TabScreen
      title="Lainnya"
      desktopTitle="Pengaturan"
      desktopHeader="page"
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
        <div className="grid gap-ns-2xl lg:items-start lg:gap-x-ns-3xl wide:grid-cols-[minmax(0,1fr)_23.75rem]">
          <div className="flex flex-col gap-ns-2xl">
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

            <div className="flex flex-col gap-ns-2xl lg:hidden">
              <DashboardSection title="Operasional">
                <DashboardList>
                  <ListItem
                    icon={<ClipboardCheckIcon />}
                    title="Presensi"
                    description="Verifikasi presensi dan keberatan wali"
                    chevron
                    render={<Link to="/pengelola/presensi" />}
                  />
                </DashboardList>
              </DashboardSection>

              <DashboardSection title="Data master">
                <DashboardList>
                  <ListItem
                    icon={<GraduationCapIcon />}
                    title="Data Tutor"
                    description={`${data.tutors.total} tutor · ${data.tutors.active} aktif`}
                    chevron
                    render={<Link to="/pengelola/tutor" />}
                  />
                  <ListItem
                    icon={<UsersIcon />}
                    title="Data Siswa"
                    description={`${data.students.total} siswa · ${data.students.active} aktif`}
                    chevron
                    render={<Link to="/pengelola/siswa" />}
                  />
                  <ListItem
                    icon={<LockIcon />}
                    title="Manajemen Akun"
                    description="Wali, tutor, dan pengelola"
                    chevron
                    render={<Link to="/pengelola/akun" />}
                  />
                </DashboardList>
              </DashboardSection>

              <DashboardSection title="Laporan">
                <DashboardList>
                  <ListItem
                    icon={<BookOpenIcon />}
                    title="Rekap & Riwayat Les"
                    description="Sesi per tutor dan siswa"
                    chevron
                    render={<Link to="/pengelola/riwayat" />}
                  />
                  <ListItem
                    icon={<ReceiptIcon />}
                    title="Laporan Keuangan"
                    description="Tagihan, pembayaran, dan honor"
                    chevron
                    render={<Link to="/pengelola/laporan-keuangan" />}
                  />
                </DashboardList>
              </DashboardSection>
            </div>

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
          </div>

          <div className="flex flex-col gap-ns-2xl">
            <ThemeSetting />

            <SecuritySection />

            <LogoutItem description="Anda perlu masuk lagi dengan email/username dan password untuk mengelola data LBB." />
          </div>
        </div>
      ) : null}
    </TabScreen>
  )
}

export { LainnyaPengelola }
