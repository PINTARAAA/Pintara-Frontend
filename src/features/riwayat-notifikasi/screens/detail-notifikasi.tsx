import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { format } from "date-fns"
import { id as localeId } from "date-fns/locale"
import { Link, useNavigate, useParams } from "react-router"

import {
  DetailScreen,
  StatusBadge,
  Badge,
  Button,
  DataState,
  toast,
} from "@/components"
import { InfoCard } from "@/features/data-master/components"
import {
  channelContact,
  KIND_LABEL,
  hidesMessage,
  isNotFoundError,
  notificationLogQuery,
  recipientLabel,
  resendNotification,
  resendFailureReason,
} from "@/features/riwayat-notifikasi/api"
import { useGoBack } from "@/hooks"
import { getErrorMessage } from "@/lib/api"
import type { NotificationLog } from "@/types/riwayat-notifikasi"

/*
 * P13 · Detail Notifikasi · Figma "Riwayat Notifikasi / Detail gagal".
 *
 * Kartu judul (jenis, waktu, status) → Pengiriman (penerima, kanal · kontak,
 * percobaan, penyebab) → Isi pesan → catatan. Gagal: bilah aksi Ubah Kontak
 * (Manajemen Akun) · Kirim Ulang; berhasil → kembali ke daftar dengan toast.
 *
 * Desktop (Figma "… / Detail gagal (Desktop)"): Page header "← Riwayat
 * Notifikasi" dengan tombol di kanan; kartu judul selebar konten, lalu
 * Pengiriman dan Isi pesan berdampingan (dua kolom, jarak 24).
 */
const stamp = (d: Date) => format(d, "EEEE, d MMM yyyy · HH.mm", { locale: localeId })

function DetailNotifikasi() {
  const { logId = "" } = useParams()
  const navigate = useNavigate()
  const goBack = useGoBack()
  const queryClient = useQueryClient()
  const query = useQuery(notificationLogQuery(logId))
  const log = query.data
  const contactAccount =
    log?.recipients.length === 1 ? log.recipients[0].accountId : undefined

  const resend = useMutation({
    mutationFn: () => resendNotification(logId),
    networkMode: "always",
    onSuccess: (updated) => {
      void queryClient.invalidateQueries({ queryKey: ["riwayat-notifikasi"] })
      const names = updated.recipients.map((r) => r.name).join(", ")
      toast.success("Notifikasi terkirim ulang", {
        /* BUG-03: kirim ulang kredensial menerbitkan password sementara baru */
        description:
          updated.kind === "kredensial-akun"
            ? `Password sementara baru dikirim ke ${names}. Password sementara sebelumnya tidak berlaku lagi.`
            : `Status ke ${names} diperbarui menjadi Terkirim.`,
      })
      goBack()
    },
    onError: (error) => {
      void queryClient.invalidateQueries({ queryKey: ["riwayat-notifikasi"] })
      const reason = resendFailureReason(error)
      toast.error("Notifikasi masih gagal terkirim", {
        description: reason
          ? `${reason}. Perbarui kontak penerima lalu kirim ulang.`
          : getErrorMessage(error),
      })
    },
  })

  return (
    <DetailScreen
      title="Detail Notifikasi"
      backLabel="Riwayat Notifikasi"
      backTo="/pengelola/riwayat-notifikasi"
      desktopHeader="page"
      desktopActions="header"
      desktopWidth="wide"
      footer={
        log?.status === "gagal" && (
          <>
            {contactAccount && (
              <Button
                variant="secondary"
                nativeButton={false}
                render={<Link to={`/pengelola/akun/${contactAccount}/ubah`} />}
              >
                Ubah Kontak
              </Button>
            )}
            <Button onClick={() => resend.mutate()} disabled={resend.isPending}>
              {resend.isPending ? "Mengirim…" : "Kirim Ulang"}
            </Button>
          </>
        )
      }
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat notifikasi…" />
      ) : query.isError ? (
        isNotFoundError(query.error) ? (
          <DataState
            state="empty"
            title="Log notifikasi tidak ditemukan"
            description="Log ini mungkin sudah dihapus atau tautannya keliru."
            action={{
              label: "Kembali ke Riwayat Notifikasi",
              onClick: () => navigate("/pengelola/riwayat-notifikasi", { replace: true }),
            }}
          />
        ) : (
          <DataState
            state="error"
            title="Notifikasi gagal dimuat"
            description="Periksa koneksi Anda, lalu coba lagi."
            action={{ label: "Coba lagi", onClick: () => query.refetch() }}
          />
        )
      ) : log ? (
        <LogBody log={log} />
      ) : null}
    </DetailScreen>
  )
}

function LogBody({ log }: { log: NotificationLog }) {
  const failed = log.status === "gagal"
  return (
    <>
      <section
        aria-label="Ringkasan notifikasi"
        className="gap-ns-s border-grayscale-border-default bg-grayscale-surface-default p-ns-l flex flex-col items-start rounded-(--comp-radius-md) border leading-normal"
      >
        <h2 className="text-body text-grayscale-text-title font-bold">
          {KIND_LABEL[log.kind]}
        </h2>
        <p className="text-caption text-grayscale-text-caption">{stamp(log.sentAt)}</p>
        <div className="gap-ns-s flex flex-wrap">
          <StatusBadge category="notifikasi" status={log.status} />
          {log.simulated && <Badge tone="info">Simulasi</Badge>}
        </div>
        {log.simulated && (
          <p className="text-caption text-grayscale-text-caption">
            Pesan hanya dicatat, belum benar-benar dikirim ke penerima karena
            layanan WhatsApp/email belum tersambung.
          </p>
        )}
      </section>

      {/* Desktop: Pengiriman & Isi pesan berdampingan */}
      <div className="lg:gap-ns-2xl contents lg:grid lg:grid-cols-2">
      <InfoCard
        title="Pengiriman"
        rows={[
          ["Penerima", log.recipients.map(recipientLabel).join(", ")],
          ["Kanal", channelContact(log)],
          [
            "Percobaan",
            `${log.attempts} kali, terakhir ${format(log.lastAttemptAt, "HH.mm")}`,
          ],
          ...(failed && log.reason
            ? ([["Penyebab", log.reason]] as [string, string][])
            : []),
          ...(log.resentAt
            ? ([["Dikirim ulang", format(log.resentAt, "d MMM, HH.mm", { locale: localeId })]] as [
                string,
                string,
              ][])
            : []),
        ]}
      />

      <InfoCard title="Isi pesan">
        <p className="bg-grayscale-surface-subtitle px-ns-l py-ns-m text-subtitle text-grayscale-text-title rounded-(--comp-radius-md) leading-normal whitespace-pre-wrap">
          {hidesMessage(log)
            ? "Isi pesan disembunyikan karena memuat password sementara."
            : log.message}
        </p>
      </InfoCard>
      </div>

      {failed && (
        <p className="text-caption text-grayscale-text-caption leading-normal">
          {log.permanent
            ? `Kirim ulang tidak akan berhasil selama ${log.channel === "email" ? "email" : "nomor"} masih tidak aktif. Perbarui kontak ${log.recipients[0]?.role === "wali" ? "wali" : "tutor"} terlebih dahulu bila perlu.`
            : "Penyebab bersifat sementara. Kirim ulang biasanya berhasil setelah penerima kembali terjangkau."}
        </p>
      )}
    </>
  )
}

export { DetailNotifikasi }
