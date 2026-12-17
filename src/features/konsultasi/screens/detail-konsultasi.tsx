import * as React from "react"
import { useQuery } from "@tanstack/react-query"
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
  Card,
  CardTitle,
  ConfirmDialog,
  DataState,
  DetailScreen,
  Field,
  FieldDescription,
  FieldLabel,
  ListItem,
  StatusBadge,
  Textarea,
} from "@/components"
import { DashboardList } from "@/features/dashboard/components"
import { SummaryRow } from "@/features/pendaftaran/components"
import { CardSection, CardSectionDivider } from "@/features/tagihan/components"
import { consultationsQuery } from "@/features/konsultasi/api"
import {
  useCreateConsultationAccount,
  useNoteForm,
  useUpdateConsultationStatus,
} from "@/features/konsultasi/hooks"
import { getErrorMessage } from "@/lib/api"
import { formatDateTime, formatPhone, toWhatsAppUrl } from "@/lib/format"
import type { Consultation } from "@/types/konsultasi"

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
  const [createOpen, setCreateOpen] = React.useState(false)
  const [closeOpen, setCloseOpen] = React.useState(false)

  const setStatus = useUpdateConsultationStatus(c.id)
  const createAccount = useCreateConsultationAccount({
    consultationId: c.id,
    email: c.email,
  })

  const open = c.status === "baru" || c.status === "dihubungi"
  const canCreate = !c.accountId && c.status !== "ditutup"
  const whatsappUrl = toWhatsAppUrl(
    c.whatsapp,
    `Halo ${c.parentName}, kami dari LBB Jelajah Ilmu menindaklanjuti permintaan konsultasi les Anda.`
  )
  const manualAccountUrl = `/pengelola/akun/tambah?${new URLSearchParams({
    peran: "wali",
    nama: c.parentName,
    wa: c.whatsapp,
  })}`
  const busy = setStatus.isPending || createAccount.isPending
  const row = "w-[104px]"

  return (
    <>
      {canCreate && !c.email && (
        <AlertBanner
          status="warning"
          title="Email belum diisi"
          description="Akun wali tidak bisa dibuat dari sini tanpa email. Tanyakan email saat menghubungi, lalu buat akun lewat Manajemen Akun."
        />
      )}

      <div className="contents lg:grid lg:items-start lg:gap-x-ns-3xl wide:grid-cols-[minmax(0,1fr)_420px]">
        <div className="contents lg:flex lg:flex-col lg:gap-ns-2xl wide:col-start-1 wide:row-start-1">
          <Card size="compact" className="gap-ns-l">
            <div className="flex flex-col gap-ns-s">
              <div className="flex items-start justify-between gap-ns-m">
                <CardTitle>{c.parentName}</CardTitle>
                <div className="shrink-0">
                  <StatusBadge category="konsultasi" status={c.status} />
                </div>
              </div>
              <p className="text-caption leading-normal text-grayscale-text-caption">
                Konsultasi masuk, {formatDateTime(c.createdAt)}
              </p>
            </div>

            <CardSectionDivider />

            <div className="@container">
              <div className="grid gap-ns-l @2xl:grid-cols-2 @2xl:gap-ns-2xl">
                <CardSection title="Kontak">
                  <dl className="flex flex-col gap-ns-s">
                    <SummaryRow label="WhatsApp" labelClassName={row}>
                      {formatPhone(c.whatsapp)}
                    </SummaryRow>
                    <SummaryRow label="Email" labelClassName={row}>
                      {c.email ? (
                        <span className="break-all">{c.email}</span>
                      ) : (
                        <span className="font-normal text-grayscale-text-caption">
                          Belum diisi
                        </span>
                      )}
                    </SummaryRow>
                  </dl>
                </CardSection>

                <CardSection title="Kebutuhan les">
                  <dl className="flex flex-col gap-ns-s">
                    <SummaryRow label="Jenjang" labelClassName={row}>
                      {c.studentLevel || "-"}
                    </SummaryRow>
                    <SummaryRow label="Mata pelajaran" labelClassName={row}>
                      {c.subjects.join(", ") || "-"}
                    </SummaryRow>
                    <SummaryRow label="Kecamatan" labelClassName={row}>
                      {c.district || "-"}
                    </SummaryRow>
                    {c.studentName && (
                      <SummaryRow label="Siswa" labelClassName={row}>
                        {c.studentName}
                      </SummaryRow>
                    )}
                    {c.message && (
                      <SummaryRow label="Pesan" labelClassName={row}>
                        <span className="whitespace-pre-wrap">{c.message}</span>
                      </SummaryRow>
                    )}
                  </dl>
                </CardSection>
              </div>
            </div>

            <CardSectionDivider />

            <NoteForm consultation={c} />
          </Card>
        </div>

        <Card
          size="compact"
          aria-labelledby="konsultasi-tindakan"
          className="overflow-hidden wide:col-start-2 wide:row-start-1"
        >
          <CardTitle id="konsultasi-tindakan">Tindakan</CardTitle>
          <DashboardList className="-mx-(--card-padding) -mb-(--card-padding) rounded-none border-x-0 border-b-0">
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
        </Card>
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

function NoteForm({ consultation: c }: { consultation: Consultation }) {
  const { saved, note, setNote, save } = useNoteForm(c)

  return (
    <CardSection title="Catatan pengelola">
      <Field>
        <FieldLabel htmlFor="consultation-note" className="sr-only">
          Catatan pengelola
        </FieldLabel>
        <Textarea
          id="consultation-note"
          size="sm"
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
        className="self-end"
        disabled={save.isPending || note.trim() === saved.trim()}
        onClick={() => save.mutate()}
      >
        {save.isPending ? "Menyimpan…" : "Simpan catatan"}
      </Button>
    </CardSection>
  )
}

export { DetailKonsultasi }
