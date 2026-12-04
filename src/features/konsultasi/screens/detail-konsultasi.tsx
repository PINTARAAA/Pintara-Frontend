import * as React from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  CircleCheckIcon,
  CircleXIcon,
  PhoneIcon,
  RotateCcwIcon,
  UserIcon,
  UserPlusIcon,
} from "lucide-react"
import { Link, useNavigate, useParams } from "react-router"

import {
  AlertBanner,
  Button,
  ConfirmDialog,
  DataState,
  DetailScreen,
  Field,
  FieldDescription,
  FieldLabel,
  ListItem,
  StatusBadge,
  Textarea,
  toast,
} from "@/components"
import { DashboardList } from "@/features/dashboard/components"
import { InfoCard } from "@/features/data-master/components"
import {
  consultationsQuery,
  createConsultationAccount,
  existingAccountOf,
  isDuplicateEmailError,
  isMissingEmailError,
  updateConsultation,
} from "@/features/konsultasi/api"
import { showCredentialToast } from "@/features/manajemen-akun/lib"
import { getErrorMessage } from "@/lib/api"
import { formatDateTime, formatPhone, toWhatsAppUrl } from "@/lib/format"
import type { Consultation, ConsultationStatus } from "@/types/konsultasi"

/*
 * P2b · Detail Konsultasi (temuan #44) · `/pengelola/konsultasi/:id` (juga
 * tujuan notifikasi "Konsultasi baru dari landing page"). Belum ada frame
 * Figma; pola mengikuti Manajemen Akun / Detail.
 *
 * Ringkasan (nama, waktu masuk, status) → Kontak → Kebutuhan les (+ pesan)
 * → Catatan pengelola. Kolom kanan (desktop) / bawah (mobile): Tindakan
 *   - Hubungi lewat WhatsApp (pesan pembuka terisi)
 *   - Tandai sudah dihubungi (baru → dihubungi)
 *   - Buat akun wali (POST …/akun; password sementara mengikuti #36)
 *   - Tutup konsultasi / Buka kembali
 *   - Lihat akun wali (setelah akun dibuat)
 * BE belum punya GET detail, jadi data dipilih dari daftar. Email hanya bisa
 * diisi lewat formulir landing page (PATCH hanya status + catatan); bila
 * kosong, akun dibuat lewat Tambah Akun dengan nama & WhatsApp terisi.
 */
const BACK = "/pengelola/konsultasi"
const NOTE_MAX = 500

function DetailKonsultasi() {
  const { consultationId = "" } = useParams()
  const navigate = useNavigate()
  const query = useQuery(consultationsQuery())
  const consultation = query.data?.find((c) => c.id === consultationId)

  return (
    <DetailScreen
      title="Detail Konsultasi"
      backLabel="Konsultasi"
      backTo={BACK}
      desktopHeader="page"
      desktopWidth="wide"
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat konsultasi…" />
      ) : query.isError ? (
        <DataState
          state="error"
          title="Konsultasi gagal dimuat"
          description={getErrorMessage(query.error)}
          action={{ label: "Coba lagi", onClick: () => query.refetch() }}
        />
      ) : !consultation ? (
        <DataState
          state="empty"
          title="Konsultasi tidak ditemukan"
          description="Permintaan ini mungkin sudah dihapus atau tautannya keliru."
          action={{
            label: "Kembali ke Konsultasi",
            onClick: () => navigate(BACK, { replace: true }),
          }}
        />
      ) : (
        <ConsultationBody consultation={consultation} />
      )}
    </DetailScreen>
  )
}

function ConsultationBody({ consultation: c }: { consultation: Consultation }) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [createOpen, setCreateOpen] = React.useState(false)
  const [closeOpen, setCloseOpen] = React.useState(false)
  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: ["konsultasi"] })

  const setStatus = useMutation({
    mutationFn: (status: ConsultationStatus) =>
      updateConsultation(c.id, { status }),
    networkMode: "always",
    onSuccess: (updated) => {
      void refresh()
      toast.success(STATUS_TOAST[updated.status])
    },
    onError: (error) =>
      toast.error("Status gagal diubah", {
        description: getErrorMessage(error),
      }),
  })

  const createAccount = useMutation({
    mutationFn: () => createConsultationAccount(c.id),
    networkMode: "always",
    onSuccess: (result) => {
      void refresh()
      void queryClient.invalidateQueries({ queryKey: ["manajemen-akun"] })
      showCredentialToast(
        "Akun wali dibuat",
        result.credentialDelivery,
        navigate,
      )
    },
    onError: (error) => {
      void refresh()
      if (existingAccountOf(error) !== null) {
        toast.error("Akun sudah dibuat", {
          description:
            "Akun untuk konsultasi ini sudah ada. Status terbaru ditampilkan.",
        })
      } else if (isDuplicateEmailError(error)) {
        toast.error("Email sudah dipakai akun lain", {
          description: `${c.email} sudah terdaftar. Cari akunnya di Manajemen Akun.`,
        })
      } else if (isMissingEmailError(error)) {
        toast.error("Email belum diisi", {
          description:
            "Buat akun lewat Manajemen Akun dan lengkapi emailnya di sana.",
        })
      } else {
        toast.error("Akun gagal dibuat", {
          description: getErrorMessage(error),
        })
      }
    },
  })

  const open = c.status === "baru" || c.status === "dihubungi"
  const canCreate = !c.accountId && c.status !== "ditutup"
  const whatsappUrl = toWhatsAppUrl(
    c.whatsapp,
    `Halo ${c.parentName}, kami dari LBB Jelajah Ilmu menindaklanjuti permintaan konsultasi les Anda.`,
  )
  /* Tanpa email, BE tidak bisa membuat akun dari konsultasi (422) */
  const manualAccountUrl = `/pengelola/akun/tambah?${new URLSearchParams({
    peran: "wali",
    nama: c.parentName,
    wa: c.whatsapp,
  })}`
  const busy = setStatus.isPending || createAccount.isPending

  return (
    <>
      <div className="gap-ns-s bg-grayscale-surface-subtitle px-ns-l py-ns-m flex flex-col items-start rounded-(--comp-radius-md) leading-normal">
        <p className="text-subtitle text-grayscale-text-title font-bold">
          {c.parentName}
        </p>
        <p className="text-caption text-grayscale-text-caption">
          Konsultasi masuk · {formatDateTime(c.createdAt)}
        </p>
        <StatusBadge category="konsultasi" status={c.status} />
      </div>

      {canCreate && !c.email && (
        <AlertBanner
          status="warning"
          title="Email belum diisi"
          description="Akun wali tidak bisa dibuat dari sini tanpa email. Tanyakan email saat menghubungi, lalu buat akun lewat Manajemen Akun."
        />
      )}

      <div className="lg:gap-x-ns-3xl contents lg:grid wide:grid-cols-[minmax(0,1fr)_420px] lg:items-start">
        <div className="lg:gap-ns-2xl contents wide:col-start-1 wide:row-start-1 lg:flex lg:flex-col">
          <InfoCard
            title="Kontak"
            rows={[
              ["WhatsApp", formatPhone(c.whatsapp)],
              [
                "Email",
                c.email ? (
                  <span className="break-all">{c.email}</span>
                ) : (
                  <span className="text-grayscale-text-caption">
                    Belum diisi
                  </span>
                ),
              ],
            ]}
          />
          <InfoCard
            title="Kebutuhan les"
            rows={[
              ["Jenjang", c.studentLevel || "-"],
              ["Mata pelajaran", c.subjects.join(", ") || "-"],
              ["Kecamatan", c.district || "-"],
              ...(c.studentName
                ? ([["Siswa", c.studentName]] as [string, string][])
                : []),
              ...(c.message
                ? ([
                    [
                      "Pesan",
                      <span className="whitespace-pre-wrap">{c.message}</span>,
                    ],
                  ] as [string, React.ReactNode][])
                : []),
            ]}
          />
          <NoteForm consultation={c} />
        </div>

        <section className="gap-ns-m flex flex-col wide:col-start-2 wide:row-start-1">
          <h2 className="text-body text-grayscale-text-title leading-normal font-bold">
            Tindakan
          </h2>
          <DashboardList>
            {whatsappUrl && (
              <ListItem
                icon={<PhoneIcon />}
                title="Hubungi lewat WhatsApp"
                description={formatPhone(c.whatsapp)}
                chevron
                render={
                  <a href={whatsappUrl} target="_blank" rel="noreferrer" />
                }
              />
            )}
            {c.status === "baru" && (
              <ListItem
                icon={<CircleCheckIcon />}
                title="Tandai sudah dihubungi"
                description="Pindahkan ke tab Dihubungi"
                chevron
                render={
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setStatus.mutate("dihubungi")}
                  />
                }
              />
            )}
            {canCreate &&
              (c.email ? (
                <ListItem
                  icon={<UserPlusIcon />}
                  title="Buat akun wali"
                  description={`Password sementara dikirim ke ${c.email}`}
                  chevron
                  render={
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setCreateOpen(true)}
                    />
                  }
                />
              ) : (
                <ListItem
                  icon={<UserPlusIcon />}
                  title="Buat akun lewat Manajemen Akun"
                  description="Nama dan WhatsApp sudah terisi; lengkapi email"
                  chevron
                  render={<Link to={manualAccountUrl} />}
                />
              ))}
            {c.accountId && (
              <ListItem
                icon={<UserIcon />}
                title="Lihat akun wali"
                description="Tautkan siswa setelah pendaftaran diverifikasi"
                chevron
                render={<Link to={`/pengelola/akun/${c.accountId}`} />}
              />
            )}
            {open && (
              <ListItem
                icon={<CircleXIcon />}
                title="Tutup konsultasi"
                description="Calon wali tidak melanjutkan"
                chevron
                render={
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setCloseOpen(true)}
                  />
                }
              />
            )}
            {c.status === "ditutup" && (
              <ListItem
                icon={<RotateCcwIcon />}
                title="Buka kembali"
                description="Pindahkan ke tab Dihubungi"
                chevron
                render={
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setStatus.mutate("dihubungi")}
                  />
                }
              />
            )}
          </DashboardList>
        </section>
      </div>

      <ConfirmDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        tone="default"
        showDismiss={false}
        title={`Buat akun wali untuk ${c.parentName}?`}
        description={`Akun dibuat dengan email ${c.email} dan WhatsApp ${formatPhone(c.whatsapp)}. Password sementara dikirim ke email tersebut dan wajib diganti saat pertama masuk.`}
        confirmLabel="Buat Akun"
        onConfirm={async () => {
          await createAccount.mutateAsync().catch(() => undefined)
        }}
      />
      <ConfirmDialog
        open={closeOpen}
        onOpenChange={setCloseOpen}
        tone="destructive"
        showDismiss={false}
        title="Tutup konsultasi ini?"
        description="Konsultasi pindah ke tab Ditutup. Anda masih bisa membukanya kembali. Tulis alasannya di catatan bila perlu."
        confirmLabel="Tutup"
        onConfirm={async () => {
          await setStatus.mutateAsync("ditutup").catch(() => undefined)
        }}
      />
    </>
  )
}

const STATUS_TOAST: Record<ConsultationStatus, string> = {
  baru: "Konsultasi ditandai baru",
  dihubungi: "Konsultasi ditandai sudah dihubungi",
  jadi_akun: "Akun wali dibuat",
  ditutup: "Konsultasi ditutup",
}

/* Catatan internal pengelola (PATCH note); kosongkan untuk menghapus */
function NoteForm({ consultation: c }: { consultation: Consultation }) {
  const queryClient = useQueryClient()
  const saved = c.note ?? ""
  const [note, setNote] = React.useState(saved)
  const [synced, setSynced] = React.useState(saved)
  if (saved !== synced) {
    setSynced(saved)
    setNote(saved)
  }

  const save = useMutation({
    mutationFn: () => updateConsultation(c.id, { note }),
    networkMode: "always",
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["konsultasi"] })
      toast.success("Catatan disimpan")
    },
    onError: (error) =>
      toast.error("Catatan gagal disimpan", {
        description: getErrorMessage(error),
      }),
  })

  return (
    <section className="gap-ns-m flex flex-col">
      <Field>
        <FieldLabel htmlFor="consultation-note">Catatan pengelola</FieldLabel>
        <Textarea
          id="consultation-note"
          value={note}
          maxLength={NOTE_MAX}
          placeholder="Contoh: Sudah ditelepon, minta jadwal sore. Email menyusul."
          onChange={(e) => setNote(e.target.value)}
        />
        <FieldDescription counter={`${note.length}/${NOTE_MAX}`}>
          Hanya terlihat oleh pengelola.
        </FieldDescription>
      </Field>
      <Button
        variant="secondary"
        className="self-start"
        disabled={save.isPending || note.trim() === saved.trim()}
        onClick={() => save.mutate()}
      >
        {save.isPending ? "Menyimpan…" : "Simpan catatan"}
      </Button>
    </section>
  )
}

export { DetailKonsultasi }
