import { useQuery } from "@tanstack/react-query"
import { UserIcon } from "lucide-react"
import { Link } from "react-router"

import {
  TabScreen,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  DataState,
  ListItem,
} from "@/components"
import { waliAccountQuery } from "@/features/akun/api"
import {
  AccountHelp,
  AccountProfile,
  OwnProfilePhoto,
} from "@/features/akun/components"

import {
  DashboardSection,
  ExpandableList,
} from "@/features/dashboard/components"
import { SummaryRow } from "@/features/pendaftaran/components"

function AkunWali() {
  const query = useQuery(waliAccountQuery())
  const account = query.data

  return (
    <TabScreen title="Akun" desktopHeader="page">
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
              title="Siswa tertaut"
              action={{ label: "Daftarkan anak lain", to: "/wali/pendaftaran" }}
            >
              <ExpandableList
                items={account.students}
                renderItem={(student) => (
                  <ListItem
                    key={student.id}
                    icon={<UserIcon />}
                    title={student.name}
                    description={[student.grade, student.subjects.join(", ")]
                      .filter(Boolean)
                      .join(" · ")}
                    chevron
                    render={<Link to={`/wali/jadwal?siswa=${student.id}`} />}
                  />
                )}
              />
            </DashboardSection>

            <DashboardSection
              title="Data akun"
              action={{ label: "Ubah kontak", to: "/wali/akun/ubah" }}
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
                      {account.whatsapp}
                    </SummaryRow>
                    <SummaryRow label="Username" labelClassName="w-[104px]">
                      {account.username}
                    </SummaryRow>
                  </dl>
                </CardContent>
              </Card>
              <p className="text-caption leading-normal text-grayscale-text-caption">
                Perlu mengubah nama atau username? Hubungi Pengelola LBB.
              </p>
            </DashboardSection>
          </div>

          <div className="flex flex-col gap-ns-2xl">
            <AccountHelp
              lbbContact={account.lbbContact}
              appVersion={account.appVersion}
              logoutDescription={`Anda perlu masuk lagi dengan email/username dan password untuk mengakses data ${account.students.map((s) => s.name.split(" ")[0]).join(" dan ")}.`}
            />
          </div>
        </div>
      ) : null}
    </TabScreen>
  )
}

export { AkunWali }
