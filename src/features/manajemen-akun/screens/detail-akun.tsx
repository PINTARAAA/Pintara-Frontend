import * as React from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { format } from "date-fns"
import { id as localeId } from "date-fns/locale"
import {
  CircleCheckIcon,
  CircleXIcon,
  LockIcon,
  PencilIcon,
  UserIcon,
} from "lucide-react"
import { Link, useNavigate, useParams } from "react-router"

import {
  DetailScreen,
  ConfirmDialog,
  Button,
  Checkbox,
  DataState,
  ListItem,
  Sheet,
  SheetContent,
  SheetTitle,
  toast,
} from "@/components"
import { DashboardList, ExpandableList } from "@/features/dashboard/components"
import { initialsOf } from "@/features/data-master/api"
import { InfoCard, ProfileHeader } from "@/features/data-master/components"
import {
  accountQuery,
  isNotFoundError,
  linkableStudentsQuery,
  linkStudents,
  resetPassword,
  ROLE_LABEL,
  setAccountStatus,
} from "@/features/manajemen-akun/api"
import { showCredentialToast } from "@/features/manajemen-akun/lib"
import type { AccountDetail } from "@/types/manajemen-akun"
import { getErrorMessage, queryKeys } from "@/lib/api"
import { cn } from "@/lib/styles"
import { formatRelativeDay } from "@/lib/format"

const lastLogin = (d: Date | null) =>
  d ? `${formatRelativeDay(d)}, ${format(d, "HH.mm")}` : "Belum pernah login"

function DetailAkun() {
  const { accountId = "" } = useParams()
  const navigate = useNavigate()
  const query = useQuery(accountQuery(accountId))
  const account = query.data

  return (
    <DetailScreen
      title="Detail Akun"
      backLabel="Manajemen Akun"
      backTo="/pengelola/akun"
      desktopHeader="page"
      desktopWidth="wide"
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat akun…" />
      ) : query.isError ? (
        isNotFoundError(query.error) ? (
          <DataState
            state="empty"
            title="Akun tidak ditemukan"
            description="Akun ini mungkin sudah dihapus atau tautannya keliru."
            action={{
              label: "Kembali ke Manajemen Akun",
              onClick: () => navigate("/pengelola/akun", { replace: true }),
            }}
          />
        ) : (
          <DataState
            state="error"
            title="Akun gagal dimuat"
            description={getErrorMessage(query.error)}
            action={{ label: "Coba lagi", onClick: () => query.refetch() }}
          />
        )
      ) : account ? (
        <AccountBody account={account} />
      ) : null}
    </DetailScreen>
  )
}

function AccountBody({ account }: { account: AccountDetail }) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [resetOpen, setResetOpen] = React.useState(false)
  const [statusOpen, setStatusOpen] = React.useState(false)
  const [linkOpen, setLinkOpen] = React.useState(false)
  const active = account.status === "aktif"
  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: queryKeys.manajemenAkun.all })

  const reset = useMutation({
    mutationFn: () => resetPassword(account.id),
    networkMode: "always",
    onSuccess: ({ credentialDelivery }) =>
      showCredentialToast("Password direset", credentialDelivery, navigate),
    onError: (error) =>
      toast.error("Password gagal direset", {
        description: getErrorMessage(error),
      }),
  })

  const status = useMutation({
    mutationFn: () =>
      setAccountStatus(account.id, active ? "nonaktif" : "aktif"),
    networkMode: "always",
    onSuccess: (updated) => {
      void invalidate()
      toast.success(
        updated.status === "aktif"
          ? "Akun aktif kembali"
          : "Akun dinonaktifkan",
        {
          description:
            updated.status === "aktif"
              ? `${updated.name} bisa login lagi.`
              : `${updated.name} tidak bisa login sampai akun diaktifkan kembali.`,
        }
      )
    },
    onError: (error) =>
      toast.error("Status akun gagal diubah", {
        description: getErrorMessage(error),
      }),
  })

  return (
    <>
      <ProfileHeader
        name={account.name}
        initials={initialsOf(account.name)}
        caption={`${ROLE_LABEL[account.role]} · dibuat ${format(account.createdAt, "d MMM yyyy", { locale: localeId })}`}
        status={account.status}
      />

      <div className="contents lg:grid lg:items-start lg:gap-x-ns-3xl wide:grid-cols-[minmax(0,1fr)_420px]">
        <div className="contents lg:flex lg:flex-col lg:gap-ns-2xl wide:col-start-1 wide:row-start-1">
          <InfoCard
            title="Data akun"
            rows={[
              ["Email", <span className="break-all">{account.email}</span>],
              ["Username", account.username],
              ["WhatsApp", account.phone],
              ["Login terakhir", lastLogin(account.lastLoginAt)],
            ]}
          />

          {account.role === "wali" && (
            <section className="flex flex-col gap-ns-m">
              <div className="flex items-center justify-between gap-ns-s">
                <h2 className="text-body leading-normal font-bold text-grayscale-text-title">
                  Siswa tertaut
                </h2>
                <Button
                  variant="tertiary"
                  size="sm"
                  className="-my-ns-s -mr-ns-l"
                  onClick={() => setLinkOpen(true)}
                >
                  Tautkan siswa
                </Button>
              </div>
              {account.students.length > 0 ? (
                <ExpandableList
                  items={account.students}
                  renderItem={(s) => (
                    <ListItem
                      key={s.id}
                      icon={<UserIcon />}
                      title={s.name}
                      description={`Kelas ${s.grade} · ${s.status}`}
                      chevron
                      render={<Link to={`/pengelola/siswa/${s.id}`} />}
                    />
                  )}
                />
              ) : (
                <p className="rounded-(--comp-radius-md) border border-grayscale-border-default bg-grayscale-surface-default p-ns-l text-subtitle leading-normal text-grayscale-text-caption">
                  Belum ada siswa tertaut. Wali hanya bisa melihat data siswa
                  yang ditautkan ke akunnya.
                </p>
              )}
            </section>
          )}
        </div>

        <section className="flex flex-col gap-ns-m wide:col-start-2 wide:row-start-1">
          <h2 className="text-body leading-normal font-bold text-grayscale-text-title">
            Tindakan
          </h2>
          <DashboardList>
            <ListItem
              icon={<PencilIcon />}
              title="Ubah data akun"
              chevron
              render={<Link to={`/pengelola/akun/${account.id}/ubah`} />}
            />
            <ListItem
              icon={<LockIcon />}
              title="Reset password"
              description="Kirim password sementara ke email"
              chevron
              render={
                <button
                  type="button"
                  disabled={reset.isPending}
                  onClick={() => setResetOpen(true)}
                />
              }
            />
            <ListItem
              icon={active ? <CircleXIcon /> : <CircleCheckIcon />}
              title={active ? "Nonaktifkan akun" : "Aktifkan kembali akun"}
              description={
                active
                  ? "Akun tidak bisa dipakai untuk login"
                  : "Akun bisa dipakai untuk login lagi"
              }
              chevron
              render={
                <button
                  type="button"
                  disabled={status.isPending}
                  onClick={() => setStatusOpen(true)}
                />
              }
            />
          </DashboardList>
        </section>
      </div>

      <ConfirmDialog
        open={resetOpen}
        onOpenChange={setResetOpen}
        tone="warning"
        showDismiss={false}
        title={`Reset password ${account.name}?`}
        description={`Password lama tidak berlaku lagi. Password sementara dikirim ke ${account.email}.`}
        confirmLabel="Reset Password"
        onConfirm={async () => {
          await reset.mutateAsync().catch(() => undefined)
        }}
      />
      <ConfirmDialog
        open={statusOpen}
        onOpenChange={setStatusOpen}
        tone={active ? "destructive" : "default"}
        showDismiss={false}
        title={
          active
            ? `Nonaktifkan akun ${account.name}?`
            : `Aktifkan kembali akun ${account.name}?`
        }
        description={
          active
            ? "Pengguna akan keluar dari aplikasi dan tidak bisa login. Data dan riwayatnya tetap tersimpan."
            : "Pengguna bisa login lagi dengan password yang sama."
        }
        confirmLabel={active ? "Nonaktifkan" : "Aktifkan"}
        onConfirm={async () => {
          await status.mutateAsync().catch(() => undefined)
        }}
      />
      {account.role === "wali" && (
        <LinkStudentsSheet
          open={linkOpen}
          onOpenChange={setLinkOpen}
          account={account}
        />
      )}
    </>
  )
}

function LinkStudentsSheet({
  open,
  onOpenChange,
  account,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  account: AccountDetail
}) {
  const queryClient = useQueryClient()
  const students = useQuery({ ...linkableStudentsQuery(), enabled: open })
  const [selected, setSelected] = React.useState<string[]>(account.studentIds)

  const handleOpenChange = (next: boolean) => {
    if (next) setSelected(account.studentIds)
    onOpenChange(next)
  }

  const save = useMutation({
    mutationFn: () => linkStudents(account.id, selected),
    networkMode: "always",
    onSuccess: (updated) => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.manajemenAkun.all,
      })
      toast.success("Siswa tertaut diperbarui", {
        description: `${updated.students.length} siswa tertaut ke akun ${updated.name}.`,
      })
      onOpenChange(false)
    },
    onError: (error) =>
      toast.error("Siswa gagal ditautkan", {
        description: getErrorMessage(error),
      }),
  })

  const options = (students.data ?? [])
    .slice()
    .sort(
      (a, b) =>
        Number(account.studentIds.includes(b.id)) -
        Number(account.studentIds.includes(a.id))
    )

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent
        side="bottom"
        showCloseButton={false}
        className={cn(
          "max-h-[85dvh] gap-ns-l rounded-t-2xl px-ns-l pt-ns-m pb-[max(var(--spacing-ns-2xl),env(safe-area-inset-bottom))] sm:mx-auto sm:max-w-md",
          "lg:mx-0 lg:w-120 lg:max-w-[calc(100%-2rem)] lg:rounded-2xl lg:border lg:p-ns-2xl",
          "lg:data-[side=bottom]:top-1/2 lg:data-[side=bottom]:right-auto lg:data-[side=bottom]:bottom-auto lg:data-[side=bottom]:left-1/2 lg:data-[side=bottom]:-translate-x-1/2 lg:data-[side=bottom]:-translate-y-1/2"
        )}
      >
        <span
          aria-hidden="true"
          className="mx-auto h-1 w-10 shrink-0 rounded-full bg-grayscale-border-disabled lg:hidden"
        />
        <SheetTitle className="text-headline">Tautkan siswa</SheetTitle>
        {students.isPending ? (
          <DataState state="loading" bare loadingLabel="Memuat siswa…" />
        ) : students.isError ? (
          <DataState
            state="error"
            bare
            title="Daftar siswa gagal dimuat"
            action={{ label: "Coba lagi", onClick: () => students.refetch() }}
          />
        ) : (
          <div className="-mx-ns-l min-h-0 flex-1 overflow-y-auto px-ns-l">
            <fieldset className="flex flex-col">
              <legend className="sr-only">Pilih siswa</legend>
              {options.map((s) => (
                <div key={s.id} className="flex min-h-12 items-center">
                  <Checkbox
                    label={`${s.name} · Kelas ${s.grade}`}
                    checked={selected.includes(s.id)}
                    onCheckedChange={(checked) =>
                      setSelected((prev) =>
                        checked
                          ? [...prev, s.id]
                          : prev.filter((id) => id !== s.id)
                      )
                    }
                  />
                </div>
              ))}
            </fieldset>
          </div>
        )}
        <div className="flex gap-ns-m pt-ns-s *:flex-1">
          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            Batal
          </Button>
          <Button onClick={() => save.mutate()} disabled={save.isPending}>
            {save.isPending ? "Menyimpan…" : `Simpan (${selected.length})`}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}

export { DetailAkun }
