import { format } from "date-fns"
import { id as localeId } from "date-fns/locale"

import { ConfirmDialog } from "@/components"
import { useIssueBills } from "@/features/keuangan/hooks"

const monthLabel = (d: Date) => format(d, "MMMM yyyy", { locale: localeId })

function IssueBillsDialog({
  month,
  open,
  onOpenChange,
}: {
  month: Date
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const label = monthLabel(month)

  const issue = useIssueBills({
    month,
    label,
    onFinished: () => onOpenChange(false),
  })

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      tone="default"
      showDismiss={false}
      title={`Terbitkan tagihan ${label}?`}
      description={`Tagihan dibuat untuk setiap siswa dengan les aktif: sesi yang terjadwal di ${label} dikali tarif per sesi sesuai jenis sesinya. Siswa yang sudah punya tagihan periode ini dilewati, dan wali menerima notifikasi.`}
      confirmLabel="Terbitkan"
      onConfirm={async () => {
        await issue.mutateAsync().catch(() => undefined)
      }}
    />
  )
}

export { IssueBillsDialog }
