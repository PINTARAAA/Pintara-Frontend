import * as React from "react"
import { useQuery } from "@tanstack/react-query"
import { format } from "date-fns"
import { id as localeId } from "date-fns/locale"
import { EllipsisIcon, MessageCircleIcon, PencilIcon } from "lucide-react"
import { Link, useNavigate, useParams } from "react-router"

import {
  DetailScreen,
  ConfirmDialog,
  StatusBadge,
  Button,
  Card,
  CardTitle,
  DataState,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  TopAppBarButton,
} from "@/components"
import { CardSection, CardSectionDivider } from "@/features/tagihan/components"
import { SummaryRow } from "@/features/pendaftaran/components"
import {
  needsTutor,
  isNotFoundError,
  registrationQuery,
} from "@/features/verifikasi/api"
import { useVerifyRegistration } from "@/features/verifikasi/hooks"
import { getErrorMessage } from "@/lib/api"
import type { PengelolaRegistration } from "@/types/verifikasi"
import { firstName, toWhatsAppUrl } from "@/lib/format"
import {
  formatRequestedSchedule,
  formatSubmitted,
  REJECT_REASONS,
} from "@/features/verifikasi/lib"

const LIST = "/pengelola/pendaftaran"

const stamp = (date: Date) =>
  format(date, "d MMM yyyy, HH.mm", { locale: localeId })

function DetailPendaftaran() {
  const { registrationId = "" } = useParams()
  const navigate = useNavigate()
  const query = useQuery(registrationQuery(registrationId))
  const registration = query.data
  const [confirmOpen, setConfirmOpen] = React.useState(false)

  const verify = useVerifyRegistration(
    registrationId,
    () => void query.refetch()
  )

  return (
    <DetailScreen
      title="Detail Pendaftaran"
      backLabel="Pendaftaran"
      backTo="/pengelola/pendaftaran"
      desktopHeader="page"
      desktopActions="header"
      desktopWidth="wide"
      action={registration && <MoreMenu registration={registration} />}
      footer={
        registration && (
          <Actions
            registration={registration}
            onVerify={() => setConfirmOpen(true)}
          />
        )
      }
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat pendaftaran…" />
      ) : query.isError ? (
        isNotFoundError(query.error) ? (
          <DataState
            state="empty"
            title="Pendaftaran tidak ditemukan"
            description="Pendaftaran ini mungkin sudah dihapus."
            action={{
              label: "Kembali ke Pendaftaran",
              onClick: () => navigate(LIST, { replace: true }),
            }}
          />
        ) : (
          <DataState
            state="error"
            title="Pendaftaran gagal dimuat"
            description={getErrorMessage(query.error)}
            action={{ label: "Coba lagi", onClick: () => query.refetch() }}
          />
        )
      ) : registration ? (
        <>
          <RegistrationDetails registration={registration} />
          {registration.status === "menunggu_verifikasi" && (
            <p className="text-caption leading-normal text-grayscale-text-caption">
              Ada data yang keliru? Perbaiki lewat menu ⋯ sebelum memverifikasi.
            </p>
          )}

          <ConfirmDialog
            open={confirmOpen}
            onOpenChange={setConfirmOpen}
            showDismiss={false}
            title={`Verifikasi pendaftaran ${firstName(registration.student.name)}?`}
            description={`Data siswa baru akan dibuat dan ${registration.parent.name} menerima notifikasi hasil verifikasi.`}
            confirmLabel="Verifikasi"
            onConfirm={async () => {
              await verify.mutateAsync().catch(() => undefined)
            }}
          />
        </>
      ) : null}
    </DetailScreen>
  )
}

function Actions({
  registration,
  onVerify,
}: {
  registration: PengelolaRegistration
  onVerify: () => void
}) {
  if (registration.status === "menunggu_verifikasi") {
    return (
      <>
        <Button
          variant="secondary"
          nativeButton={false}
          render={<Link to={`${LIST}/${registration.id}/tolak`} />}
        >
          Tolak
        </Button>
        <Button onClick={onVerify}>Verifikasi</Button>
      </>
    )
  }
  return (
    <>
      <Button
        variant="secondary"
        nativeButton={false}
        render={<Link to={LIST} />}
      >
        Ke Daftar
      </Button>
      {needsTutor(registration) && (
        <Button
          nativeButton={false}
          render={<Link to={`/pengelola/les/pencocokan/${registration.id}`} />}
        >
          Cocokkan Tutor
        </Button>
      )}
    </>
  )
}

function MoreMenu({ registration }: { registration: PengelolaRegistration }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<TopAppBarButton label="Opsi pendaftaran" variant="plain" />}
      >
        <EllipsisIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-auto min-w-52">
        <DropdownMenuItem
          className="min-h-12"
          render={
            <a
              href={toWhatsAppUrl(registration.parent.whatsapp) ?? undefined}
              target="_blank"
              rel="noopener noreferrer"
            />
          }
        >
          <MessageCircleIcon />
          Hubungi wali via WhatsApp
        </DropdownMenuItem>
        {registration.status === "menunggu_verifikasi" && (
          <DropdownMenuItem
            className="min-h-12"
            render={<Link to={`${LIST}/${registration.id}/ubah`} />}
          >
            <PencilIcon />
            Perbaiki data
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function RegistrationDetails({
  registration: r,
}: {
  registration: PengelolaRegistration
}) {
  const row = "w-[104px]"
  const rejectionReason = REJECT_REASONS.find(
    (x) => x.value === r.rejection?.reason
  )?.label
  return (
    <>
      <Card size="compact" className="gap-ns-l">
        <div className="flex flex-col gap-ns-s">
          <div className="flex items-start justify-between gap-ns-m">
            <CardTitle>{r.student.name}</CardTitle>
            <div className="shrink-0">
              <StatusBadge category="pendaftaran" status={r.status} />
            </div>
          </div>
          <p className="text-caption leading-normal text-grayscale-text-caption">
            {formatSubmitted(r)}
          </p>
        </div>

        {r.status === "ditolak" && r.rejection && (
          <>
            <CardSectionDivider />
            <CardSection title="Penolakan">
              <dl className="flex flex-col gap-ns-s">
                <SummaryRow label="Alasan" labelClassName={row}>
                  {rejectionReason}
                </SummaryRow>
                <SummaryRow label="Pesan ke wali" labelClassName={row}>
                  <span className="font-normal">{r.rejection.message}</span>
                </SummaryRow>
                <SummaryRow label="Ditolak" labelClassName={row}>
                  {stamp(r.rejection.at)}
                </SummaryRow>
              </dl>
            </CardSection>
          </>
        )}

        <CardSectionDivider />

        <div className="grid gap-ns-l lg:grid-cols-3 lg:gap-ns-2xl">
          <CardSection title="Data siswa">
            <dl className="flex flex-col gap-ns-s">
              <SummaryRow label="Nama" labelClassName={row}>
                {r.student.name}
              </SummaryRow>
              <SummaryRow label="Kelas" labelClassName={row}>
                {r.student.grade} {r.student.level}
              </SummaryRow>
              <SummaryRow label="Sekolah" labelClassName={row}>
                {r.student.school}
              </SummaryRow>
              <SummaryRow label="Alamat les" labelClassName={row}>
                {r.student.address}
              </SummaryRow>
            </dl>
          </CardSection>

          <CardSection title="Data wali">
            <dl className="flex flex-col gap-ns-s">
              <SummaryRow label="Nama" labelClassName={row}>
                {r.parent.name}
              </SummaryRow>
              <SummaryRow label="WhatsApp" labelClassName={row}>
                {r.parent.whatsapp}
              </SummaryRow>
              <SummaryRow label="Akun" labelClassName={row}>
                <span className="break-all">{r.parent.email}</span>
              </SummaryRow>
            </dl>
          </CardSection>

          <CardSection title="Kebutuhan belajar">
            <dl className="flex flex-col gap-ns-s">
              <SummaryRow label="Mata pelajaran" labelClassName={row}>
                {r.needs.subjects.join(", ")}
              </SummaryRow>
              <SummaryRow label="Frekuensi" labelClassName={row}>
                {r.needs.perWeek}× per minggu
              </SummaryRow>
              <SummaryRow label="Jadwal diminta" labelClassName={row}>
                {formatRequestedSchedule(r.needs)}
              </SummaryRow>
              {r.needs.notes && (
                <SummaryRow label="Catatan" labelClassName={row}>
                  {r.needs.notes}
                </SummaryRow>
              )}
            </dl>
          </CardSection>
        </div>
      </Card>

      {r.status === "terverifikasi" && r.verifiedAt && (
        <p className="text-caption leading-normal text-grayscale-text-caption">
          Diverifikasi {stamp(r.verifiedAt)}.{" "}
          {r.match
            ? `Tutor: ${r.match.tutorName} (dipilih ${stamp(r.match.at)}).`
            : `Langkah berikutnya: cocokkan tutor untuk ${firstName(r.student.name)}.`}
        </p>
      )}
    </>
  )
}

export { DetailPendaftaran }
