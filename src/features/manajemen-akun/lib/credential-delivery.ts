import type { NavigateFunction } from "react-router"

import { toast } from "@/components"
import type { CredentialDelivery } from "@/types/manajemen-akun"

const CHANNEL_LABEL: Record<CredentialDelivery["channel"], string> = {
  email: "email",
  whatsapp: "WhatsApp",
}

export function showCredentialToast(
  title: string,
  delivery: CredentialDelivery | undefined,
  navigate: NavigateFunction
) {
  if (!delivery) {
    toast.success(title)
    return
  }
  const channel = CHANNEL_LABEL[delivery.channel]
  const target = delivery.to ? `${channel} ${delivery.to}` : channel
  const openLog = {
    label: "Lihat riwayat",
    onClick: () =>
      navigate(
        delivery.logId
          ? `/pengelola/riwayat-notifikasi/${encodeURIComponent(delivery.logId)}`
          : "/pengelola/riwayat-notifikasi"
      ),
  }

  if (delivery.status === "gagal") {
    toast.warning(title, {
      description: `Password sementara gagal dikirim ke ${target}${delivery.reason ? `: ${delivery.reason.replace(/\.$/, "")}` : ""}. Kirim ulang dari Riwayat Notifikasi.`,
      action: openLog,
      duration: 10_000,
    })
    return
  }
  if (delivery.simulated) {
    toast.warning(title, {
      description: `Password sementara belum benar-benar dikirim ke ${target} karena layanan ${channel} belum aktif (simulasi).`,
      action: openLog,
      duration: 10_000,
    })
    return
  }
  toast.success(title, {
    description: `Password sementara dikirim ke ${target}.`,
  })
}
