import { useQuery } from "@tanstack/react-query"
import { ChevronRightIcon, UserIcon } from "lucide-react"
import { Link } from "react-router"

import { TabScreen, Card, CardContent, DataState } from "@/components"
import { waliAccountQuery } from "@/features/akun/api"
import {
  AccountProfile,
  HelpSection,
  LogoutItem,
  OwnProfilePhoto,
  SecuritySection,
  ThemeSetting,
} from "@/features/akun/components"
import { DashboardSection } from "@/features/dashboard/components"
import { SummaryRow } from "@/features/pendaftaran/components"
import type { WaliAccount } from "@/types/akun"

function StudentCard({
  student,
}: {
  student: WaliAccount["students"][number]
}) {
  return (
    <Link
      to={`/wali/jadwal?siswa=${student.id}`}
      className="flex items-center gap-ns-m rounded-(--comp-radius-md) border border-grayscale-border-default bg-grayscale-surface-default p-ns-m transition-colors hover:bg-primary-surface-subtitle"
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-surface-subtitle text-primary-text-primary [&_svg]:size-5">
        <UserIcon aria-hidden="true" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-ns-3xs leading-normal">
        <span className="font-bold text-grayscale-text-title">
          {student.name}
        </span>
        <span className="truncate text-caption text-grayscale-text-caption">
          {[student.grade, student.subjects.join(", ")]
            .filter(Boolean)
            .join(", ")}
        </span>
      </span>
      <ChevronRightIcon
        aria-hidden="true"
        className="size-5 shrink-0 text-grayscale-text-caption"
      />
    </Link>
  )
}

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
        <div className="flex flex-col gap-ns-xl">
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

          <div className="grid gap-ns-xl lg:items-start lg:gap-x-ns-3xl wide:grid-cols-[minmax(0,1fr)_23.75rem]">
            <div className="flex flex-col gap-ns-xl">
              <DashboardSection
                title="Siswa tertaut"
                action={{
                  label: "Daftarkan anak lain",
                  to: "/wali/pendaftaran",
                }}
              >
                <ul className="grid gap-ns-m lg:grid-cols-2">
                  {account.students.map((student) => (
                    <li key={student.id}>
                      <StudentCard student={student} />
                    </li>
                  ))}
                </ul>
              </DashboardSection>

              <DashboardSection
                title="Data akun"
                action={{ label: "Ubah kontak", to: "/wali/akun/ubah" }}
              >
                <Card size="compact">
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

            <div className="flex flex-col gap-ns-xl">
              <ThemeSetting />
            </div>
          </div>

          <div className="grid gap-ns-xl lg:items-start lg:gap-x-ns-3xl wide:grid-cols-[minmax(0,1fr)_23.75rem]">
            <SecuritySection />
            <HelpSection
              lbbContact={account.lbbContact}
              appVersion={account.appVersion}
            />
          </div>

          <LogoutItem
            description={`Anda perlu masuk lagi dengan email/username dan password untuk mengakses data ${account.students.map((s) => s.name.split(" ")[0]).join(" dan ")}.`}
          />
        </div>
      ) : null}
    </TabScreen>
  )
}

export { AkunWali }
