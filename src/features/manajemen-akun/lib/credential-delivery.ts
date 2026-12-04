import type { NavigateFunction } from "react-router"

import { toast } from "@/components"
import type { CredentialDelivery } from "@/types/manajemen-akun"

/*
 * Toast hasil pengiriman password sementara (temuan #36, BUG-06). Dipakai
 * saat pengelola menambah tutor, menambah akun, dan mereset password.
 * Password tidak pernah dikembalikan API, jadi pengelola perlu tahu apakah
 * pesannya benar-benar sampai:
 *   - terkirim            → sukses, sebut kanal dan tujuannya
 *   - terkirim + simulasi → peringatan: penyedia belum dikonfigurasi BE
 *   - gagal               → peringatan + alasan
 * Dua kasus terakhir membawa tautan ke Riwayat Notifikasi (detail log bila
 * BE mengirim `logId`). Akunnya sendiri tetap tersimpan di semua kasus.
 */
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
