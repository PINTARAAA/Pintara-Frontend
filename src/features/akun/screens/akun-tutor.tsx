import { useQuery } from "@tanstack/react-query"
import { UserPlusIcon, WalletIcon } from "lucide-react"
import { Link } from "react-router"

import {
  TabScreen,
  Badge,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  DataState,
  ListItem,
} from "@/components"
import { tutorAccountQuery } from "@/features/akun/api"
import {
  AccountHelp,
  AccountProfile,
  OwnProfilePhoto,
} from "@/features/akun/components"

import {
  DashboardList,
  DashboardSection,
  NotificationButton,
} from "@/features/dashboard/components"

import { useTutorUnreadNotifications } from "@/features/notifikasi/api"
import { tutorOffersQuery } from "@/features/penawaran/api"
import { SummaryRow } from "@/features/pendaftaran/components"
import { formatRupiah } from "@/lib/format"

/*
 * T6 · Akun (tutor) · Figma "Akun / Tutor"
 *
 * Profil (avatar 56px, nama, Tutor · email) → Data akun (Kontak & login,
 * "Ubah kontak", temuan #48) → Profil mengajar (kartu "Kualifikasi &
 * ketersediaan": Mata pelajaran · Jenjang · Hari · Tarif; "Ubah
 * ketersediaan", temuan #48; tarif tetap dikelola Pengelola LBB) → Honor
 * (tautan ke /tutor/honor, temuan #50) dan Penawaran mengajar (tautan
 * permanen ke /tutor/penawaran + jumlah yang menunggu jawaban; sebelumnya
 * hanya bisa dibuka dari tugas Beranda) → Bantuan (Hubungi Pengelola LBB,
 * Tentang PINTARA) → Keluar (Confirmation modal seperti W8).
 *
 * Desktop (≥ lg, frame "Akun / Tutor (Desktop)"): halaman putih, Page header
 * "Akun" (notifikasi di sidebar); Profil · Profil mengajar di kolom utama,
 * Bantuan + Keluar 380px di kanan (jarak 32, gap tiap kolom 24).
 */
function AkunTutor() {
  const query = useQuery(tutorAccountQuery())
  const account = query.data
  const unread = useTutorUnreadNotifications()
  const offers = useQuery(tutorOffersQuery())
  const waitingOffers = offers.data?.waiting.length ?? 0

  return (
    <TabScreen
      title="Akun"
      action={<NotificationButton to="/tutor/notifikasi" unread={unread} />}
      desktopHeader="page"
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat akun…" />
      ) : query.isError ? (
        <DataState
          state="error"
          title="Akun gagal dimuat"
          description="Periksa koneksi Anda, lalu coba lagi."
          action={{ label: "Coba lagi", onClick: () => query.refetch() }}
        />
      ) : account ? (
        <div className="grid gap-ns-2xl wide:grid-cols-[minmax(0,1fr)_23.75rem] lg:items-start lg:gap-x-ns-3xl">
          <div className="flex flex-col gap-ns-2xl">
            <AccountProfile
              name={account.name}
              initials={account.initials}
              avatarUrl={account.avatarUrl}
              avatarSlot={
                <OwnProfilePhoto
                  name={account.name}
                  initials={account.initials}
                  avatarUrl={account.avatarUrl}
                  className="size-14 text-body"
                />
              }
              role={account.role}
              email={account.email}
            />

            <DashboardSection
              title="Data akun"
              action={{ label: "Ubah kontak", to: "/tutor/akun/ubah" }}
            >
              <Card size="compact">
                <CardHeader>
                  <CardTitle>Kontak &amp; login</CardTitle>
                </CardHeader>
                <CardContent>
                  <dl className="flex flex-col gap-ns-m">
                    <SummaryRow label="Email" labelClassName="w-[104px]">
                      <span className="break-all">{account.email}</span>
                    </SummaryRow>
                    <SummaryRow label="WhatsApp" labelClassName="w-[104px]">
                      {account.whatsapp || "–"}
                    </SummaryRow>
                    <SummaryRow label="Username" labelClassName="w-[104px]">
                      {account.username || "–"}
                    </SummaryRow>
                  </dl>
                </CardContent>
              </Card>
            </DashboardSection>

            <DashboardSection
              title="Profil mengajar"
              action={{
                label: "Ubah ketersediaan",
                to: "/tutor/akun/ketersediaan",
              }}
            >
              <Card size="compact">
                <CardHeader>
                  <CardTitle>Kualifikasi &amp; ketersediaan</CardTitle>
                </CardHeader>
                <CardContent>
                  <dl className="flex flex-col gap-ns-m">
                    <SummaryRow
                      label="Mata pelajaran"
                      labelClassName="w-[104px]"
                    >
                      {account.teaching.subjects.join(", ")}
                    </SummaryRow>
                    <SummaryRow label="Jenjang" labelClassName="w-[104px]">
                      {account.teaching.levels}
                    </SummaryRow>
                    <SummaryRow label="Hari" labelClassName="w-[104px]">
                      {account.teaching.availability}
                    </SummaryRow>
                    <SummaryRow label="Tarif" labelClassName="w-[104px]">
                      {formatRupiah(account.teaching.rate)} per sesi
                    </SummaryRow>
                  </dl>
                </CardContent>
              </Card>
              <p className="text-caption leading-normal text-grayscale-text-caption">
                Tarif per sesi dikelola Pengelola LBB. Perubahan ketersediaan
                dikirim ke Pengelola sebagai pemberitahuan.
              </p>
            </DashboardSection>

            <DashboardSection title="Honor & penawaran">
              <DashboardList>
                <ListItem
                  icon={<WalletIcon />}
                  title="Honor per bulan"
                  description="Rincian, status pembayaran, dan konfirmasi"
                  chevron
                  render={<Link to="/tutor/honor" />}
                />
                <ListItem
                  icon={<UserPlusIcon />}
                  title="Penawaran mengajar"
                  description="Penawaran yang menunggu jawaban dan riwayatnya"
                  badge={
                    waitingOffers > 0 ? (
                      <Badge tone="warning">{waitingOffers} menunggu</Badge>
                    ) : undefined
                  }
                  chevron
                  render={
                    <Link to="/tutor/penawaran" state={{ from: "akun" }} />
                  }
                />
              </DashboardList>
            </DashboardSection>
          </div>

          <div className="flex flex-col gap-ns-2xl">
            <AccountHelp
              lbbContact={account.lbbContact}
              appVersion={account.appVersion}
              logoutDescription="Anda perlu masuk lagi dengan email/username dan password untuk mengisi presensi dan melihat jadwal mengajar."
            />
          </div>
        </div>
      ) : null}
    </TabScreen>
  )
}

export { AkunTutor }
