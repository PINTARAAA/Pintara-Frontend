import * as React from "react"
import { useQuery } from "@tanstack/react-query"
import { format } from "date-fns"
import { id as localeId } from "date-fns/locale"
import { useNavigate, useParams } from "react-router"

import {
  DetailScreen,
  ResultScreen,
  RESULT_BUTTON_DESKTOP,
  AlertBanner,
  StatusBadge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  DataState,
  DatePicker,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  FileUpload,
  Input,
  RadioGroup,
  RadioGroupItem,
} from "@/components"
import {
  honorDetailQuery,
  METHOD_LABEL,
  isHonorNotFoundError,
} from "@/features/keuangan/api"
import { useHonorPaymentForm } from "@/features/keuangan/hooks"
import type { HonorDetail, HonorPaymentMethod } from "@/types/keuangan"
import { SummaryRow } from "@/features/pendaftaran/components"
import { DOC_ACCEPT } from "@/features/presensi/api"
import { formatRupiah, formatDate } from "@/lib/format"

const monthLabel = (d: Date) => format(d, "MMMM yyyy", { locale: localeId })
const digitsOnly = (value: string) => Number(value.replace(/\D/g, "")) || 0

function CatatPembayaranHonor() {
  const { month = "", tutorId = "" } = useParams()
  const navigate = useNavigate()
  const query = useQuery(honorDetailQuery(month, tutorId))
  const [saved, setSaved] = React.useState<HonorDetail | null>(null)

  if (saved) return <PaymentSaved honor={saved} />
  if (query.data && query.data.status !== "lunas") {
    return <PaymentForm honor={query.data} onSaved={setSaved} />
  }

  return (
    <DetailScreen
      title="Catat Pembayaran"
      backLabel="Rincian Honor"
      desktopHeader="page"
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat honor…" />
      ) : query.isError && !isHonorNotFoundError(query.error) ? (
        <DataState
          state="error"
          title="Honor gagal dimuat"
          description="Periksa koneksi Anda, lalu coba lagi."
          action={{ label: "Coba lagi", onClick: () => query.refetch() }}
        />
      ) : (
        <DataState
          state="empty"
          title={query.isError ? "Honor tidak ditemukan" : "Honor sudah lunas"}
          description="Pembayaran hanya bisa dicatat untuk honor yang belum lunas."
          action={{
            label: "Kembali ke Keuangan",
            onClick: () => navigate("/pengelola/keuangan", { replace: true }),
          }}
        />
      )}
    </DetailScreen>
  )
}

function PaymentForm({
  honor,
  onSaved,
}: {
  honor: HonorDetail
  onSaved: (honor: HonorDetail) => void
}) {
  const {
    remaining,
    method,
    setMethod,
    paidAt,
    setPaidAt,
    amount,
    setAmount,
    doc,
    errors,
    clear,
    selectFile,
    removeFile,
    validate,
    save,
    goBack,
  } = useHonorPaymentForm(honor, onSaved)

  return (
    <DetailScreen
      title="Catat Pembayaran"
      backLabel="Rincian Honor"
      desktopHeader="page"
      desktopWidth="wide"
      surface="default"
      className="gap-ns-2xl"
      footer={
        <>
          <Button
            variant="secondary"
            className="hidden lg:inline-flex"
            onClick={() => goBack()}
          >
            Batal
          </Button>
          <Button
            onClick={() => {
              if (validate() && doc.file) save.mutate(doc.file)
            }}
            disabled={save.isPending}
          >
            {save.isPending ? "Menyimpan…" : "Simpan Pembayaran"}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-ns-2xs rounded-(--comp-radius-md) bg-grayscale-surface-subtitle px-ns-l py-ns-m leading-normal">
        <p className="text-caption text-grayscale-text-caption">
          {honor.name} · {monthLabel(honor.month)}
        </p>
        <p className="text-body font-bold text-grayscale-text-title">
          {honor.payment ? "Sisa honor" : "Total honor"}{" "}
          {formatRupiah(remaining)}
        </p>
      </div>

      <form
        noValidate
        aria-label="Formulir pembayaran honor"
        onSubmit={(e) => e.preventDefault()}
        className="flex flex-col gap-ns-2xl lg:grid lg:grid-cols-2 lg:items-start lg:gap-x-ns-4xl"
      >
        <div className="contents lg:col-start-1 lg:row-start-1 lg:flex lg:flex-col lg:gap-ns-2xl">
          <fieldset className="flex flex-col gap-ns-m">
            <legend className="mb-ns-m text-body leading-normal font-bold text-grayscale-text-title">
              Metode pengambilan{" "}
              <span className="text-grayscale-text-negative">*</span>
            </legend>
            <RadioGroup
              value={method}
              onValueChange={(v) => setMethod(v as HonorPaymentMethod)}
              className="gap-0 *:min-h-12 lg:grid-cols-2 lg:gap-x-ns-2xl lg:*:min-h-8"
            >
              <RadioGroupItem
                value="tunai"
                label="Tunai · diambil langsung di LBB"
              />
              <RadioGroupItem value="transfer" label="Transfer bank" />
            </RadioGroup>
          </fieldset>

          <Field>
            <FieldLabel htmlFor="paid-at" required>
              Tanggal pembayaran
            </FieldLabel>
            <DatePicker
              id="paid-at"
              value={paidAt}
              onValueChange={(d) => {
                setPaidAt(d)
                clear("date")
              }}
              invalid={!!errors.date}
              calendarProps={{ disabled: { after: new Date() } }}
            />
            {errors.date && <FieldError>{errors.date}</FieldError>}
          </Field>

          <Field>
            <FieldLabel htmlFor="amount" required>
              Nominal dibayar
            </FieldLabel>
            <Input
              id="amount"
              inputMode="numeric"
              autoComplete="off"
              placeholder={`Contoh: ${formatRupiah(remaining)}`}
              value={amount > 0 ? formatRupiah(amount) : ""}
              onChange={(e) => {
                setAmount(digitsOnly(e.target.value))
                clear("amount")
              }}
              aria-invalid={errors.amount ? true : undefined}
              aria-describedby={errors.amount ? "amount-error" : "amount-help"}
            />
            {errors.amount ? (
              <FieldError id="amount-error">{errors.amount}</FieldError>
            ) : (
              <FieldDescription id="amount-help">
                {amount > 0 && amount < remaining
                  ? `Tercatat sebagai pembayaran sebagian, sisa ${formatRupiah(remaining - amount)}.`
                  : `Sesuai ${honor.payment ? "sisa" : "total"} honor ${formatRupiah(remaining)}.`}
              </FieldDescription>
            )}
          </Field>
        </div>

        <div className="contents lg:col-start-2 lg:row-start-1 lg:flex lg:flex-col lg:gap-ns-2xl">
          <FileUpload
            id="proof"
            label="Bukti pembayaran"
            required
            accept={DOC_ACCEPT}
            helper="JPG, PNG, atau PDF · maks. 5 MB"
            file={doc.file}
            status={doc.status}
            progress={doc.progress}
            error={doc.status === "error" ? doc.error : errors.file}
            onSelect={selectFile}
            onRemove={removeFile}
          />

          <AlertBanner
            status="info"
            title="Hanya pencatatan"
            description="PINTARA tidak mentransfer dana. Pembayaran tetap dilakukan di luar aplikasi."
          />
        </div>
      </form>
    </DetailScreen>
  )
}

function PaymentSaved({ honor }: { honor: HonorDetail }) {
  const navigate = useNavigate()
  const payment = honor.payment!
  return (
    <ResultScreen
      pageTitle="Catat Pembayaran"
      title="Pembayaran honor tercatat"
      description={`Status honor ${honor.shortName} untuk ${monthLabel(honor.month)} sekarang ${honor.status === "lunas" ? "Dibayar" : "Dibayar sebagian"}.`}
      footer={
        <Button
          size="lg"
          className={RESULT_BUTTON_DESKTOP}
          onClick={() =>
            navigate(
              `/pengelola/keuangan?bulan=${format(honor.month, "yyyy-MM")}`,
              {
                replace: true,
              }
            )
          }
        >
          Kembali ke Rekap Honor
        </Button>
      }
    >
      <Card size="compact" className="w-full">
        <CardHeader>
          <CardTitle>Rincian pembayaran</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="flex flex-col gap-ns-m">
            <SummaryRow label="Nominal" align="between">
              {formatRupiah(payment.amount)}
            </SummaryRow>
            <SummaryRow label="Metode" align="between">
              {METHOD_LABEL[payment.method]}
            </SummaryRow>
            <SummaryRow label="Tanggal" align="between">
              {formatDate(payment.paidAt)}
            </SummaryRow>
            <SummaryRow label="Bukti" align="between">
              <span className="break-all">{payment.proof.name}</span>
            </SummaryRow>
            <SummaryRow label="Status" align="between">
              <StatusBadge category="pembayaran" status={honor.status} />
            </SummaryRow>
          </dl>
        </CardContent>
      </Card>
    </ResultScreen>
  )
}

export { CatatPembayaranHonor }
