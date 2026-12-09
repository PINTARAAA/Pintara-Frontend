import * as React from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { EllipsisIcon } from "lucide-react"
import { useNavigate } from "react-router"

import {
  ConfirmDialog,
  StatusBadge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
  toast,
  TopAppBarButton,
} from "@/components"
import { activeSchedulesOf } from "@/features/data-master/api"
import type { AccountStatus } from "@/types/data-master"
import { InitialsAvatar } from "@/features/dashboard/components"
import { SummaryRow } from "@/features/pendaftaran/components"
import { getErrorMessage } from "@/lib/api"

function ProfileHeader({
  name,
  initials,
  avatarUrl,
  avatarSlot,
  caption,
  status,
}: {
  name: string
  initials: string
  avatarUrl?: string | null
  avatarSlot?: React.ReactNode
  caption: React.ReactNode
  status: AccountStatus
}) {
  return (
    <section
      aria-label="Identitas"
      className="flex items-center gap-ns-l rounded-(--comp-radius-md) border border-grayscale-border-default bg-grayscale-surface-default p-ns-l leading-normal"
    >
      {avatarSlot ?? (
        <InitialsAvatar
          initials={initials}
          src={avatarUrl}
          className="size-14 text-subtitle"
        />
      )}
      <div className="flex min-w-0 flex-col items-start gap-ns-2xs">
        <h2 className="text-body font-bold text-grayscale-text-title">
          {name}
        </h2>
        <p className="text-caption text-grayscale-text-caption">{caption}</p>
        <StatusBadge category="akun" status={status} className="mt-ns-2xs" />
      </div>
    </section>
  )
}

function InfoCard({
  title,
  rows,
  children,
}: {
  title: string
  rows?: [label: string, value: React.ReactNode][]
  children?: React.ReactNode
}) {
  return (
    <Card size="compact">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {rows && (
          <dl className="flex flex-col gap-ns-m">
            {rows.map(([label, value]) => (
              <SummaryRow key={label} label={label}>
                {value}
              </SummaryRow>
            ))}
          </dl>
        )}
        {children}
      </CardContent>
    </Card>
  )
}

function ProfileMenu({
  items,
}: {
  items: { label: string; onClick: () => void }[]
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<TopAppBarButton label="Menu lainnya" variant="plain" />}
      >
        <EllipsisIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-auto min-w-48">
        <DropdownMenuGroup>
          {items.map((item) => (
            <DropdownMenuItem
              key={item.label}
              className="min-h-12"
              onClick={item.onClick}
            >
              {item.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function StatusToggle({
  status,
  shortName,
  queryKey,
  scheduleHint,
  deactivateNote,
  activeSchedules,
  onChange,
}: {
  status: AccountStatus
  activeSchedules: number
  shortName: string
  queryKey: readonly unknown[]
  scheduleHint: string
  deactivateNote: string
  onChange: (status: AccountStatus) => Promise<unknown>
}) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [confirmOpen, setConfirmOpen] = React.useState(false)
  const [blocked, setBlocked] = React.useState<number | null>(null)

  const mutation = useMutation({
    mutationFn: onChange,
    networkMode: "always",
    onSuccess: (_, next) => {
      void queryClient.invalidateQueries({ queryKey })
      toast.success(
        next === "nonaktif"
          ? `${shortName} dinonaktifkan`
          : `${shortName} aktif kembali`
      )
    },
    onError: (error) => {
      const schedules = activeSchedulesOf(error)
      if (schedules !== null) setBlocked(schedules)
      else
        toast.error("Status gagal diubah", {
          description: getErrorMessage(error),
        })
    },
  })

  if (status === "nonaktif") {
    return (
      <Button
        variant="secondary"
        disabled={mutation.isPending}
        onClick={() => mutation.mutate("aktif")}
      >
        {mutation.isPending ? "Mengaktifkan…" : "Aktifkan Kembali"}
      </Button>
    )
  }

  return (
    <>
      <Button
        variant="secondary"
        disabled={mutation.isPending}
        onClick={() =>
          activeSchedules > 0
            ? setBlocked(activeSchedules)
            : setConfirmOpen(true)
        }
      >
        Nonaktifkan
      </Button>
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        tone="destructive"
        title={`Nonaktifkan ${shortName}?`}
        description={deactivateNote}
        confirmLabel="Nonaktifkan"
        onConfirm={async () => {
          await mutation.mutateAsync("nonaktif").catch(() => undefined)
        }}
      />
      <ConfirmDialog
        open={blocked !== null}
        onOpenChange={(open) => !open && setBlocked(null)}
        tone="warning"
        showDismiss={false}
        title={`${shortName} belum bisa dinonaktifkan`}
        description={`Masih ada ${blocked ?? 0} jadwal les aktif. ${scheduleHint} terlebih dahulu, lalu coba lagi.`}
        cancelLabel="Tutup"
        confirmLabel="Lihat Jadwal"
        onConfirm={() => navigate("/pengelola/les/jadwal")}
      />
    </>
  )
}

export { InfoCard, ProfileHeader, ProfileMenu, StatusToggle }
