import { useQuery } from "@tanstack/react-query"
import { format } from "date-fns"
import { id as localeId } from "date-fns/locale"
import { useNavigate, useParams } from "react-router"

import {
  AlertBanner,
  DetailScreen,
  Button,
  DataState,
  DatePicker,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  FileUpload,
  Input,
} from "@/components"
import {
  billStatus,
  isReportNotFoundError,
  MANUAL_METHOD,
  studentBillQuery,
} from "@/features/keuangan/api"
import { useBillPaymentForm } from "@/features/keuangan/hooks"
import type { StudentBill } from "@/types/keuangan"
import { DOC_ACCEPT } from "@/features/presensi/api"
import { formatRupiah } from "@/lib/format"

const monthLabel = (d: Date) => format(d, "MMMM yyyy", { locale: localeId })

const FORM_POLL_INTERVAL = 5_000

function CatatPembayaranTagihan() {
  const { billId = "" } = useParams()
  const navigate = useNavigate()
  const query = useQuery({
    ...studentBillQuery(billId),
    refetchInterval: FORM_POLL_INTERVAL,
  })

  if (query.data && billStatus(query.data) !== "lunas") {
    return <PaymentForm bill={query.data} />
  }

  return (
    <DetailScreen
      title="Catat Pembayaran"
      backLabel="Rincian Tagihan"
      desktopHeader="page"
    >
      {query.isPending ? (
        <DataState state="loading" loadingLabel="Memuat tagihan…" />
      ) : query.isError && !isReportNotFoundError(query.error) ? (
        <DataState
          state="error"
          title="Tagihan gagal dimuat"
          description="Periksa koneksi Anda, lalu coba lagi."
          action={{ label: "Coba lagi", onClick: () => query.refetch() }}
        />
      ) : (
        <DataState
          state="empty"
          title={
            query.isError ? "Tagihan tidak ditemukan" : "Tagihan sudah lunas"
          }
          description="Pembayaran hanya bisa dicatat untuk tagihan yang belum lunas."
          action={{
            label: "Kembali ke Laporan Keuangan",
            onClick: () =>
              navigate("/pengelola/laporan-keuangan", { replace: true }),
          }}
        />
      )}
    </DetailScreen>
  )
}

function PaymentForm({ bill }: { bill: StudentBill }) {
  const {
    remaining,
    pending,
    amount,
    paidAt,
    setPaidAt,
    doc,
    errors,
    clear,
    selectFile,
    removeFile,
    checking,
    submit,
    save,
    goBack,
  } = useBillPaymentForm(bill)

  return (
    <DetailScreen
      title="Catat Pembayaran"
      backLabel="Rincian Tagihan"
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
            onClick={() => void submit()}
            disabled={save.isPending || checking || !!pending}
          >
            {checking
              ? "Memeriksa…"
              : save.isPending
                ? "Menyimpan…"
                : "Simpan Pembayaran"}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-ns-2xs rounded-(--comp-radius-md) bg-grayscale-surface-subtitle px-ns-l py-ns-m leading-normal">
        <p className="text-caption text-grayscale-text-caption">
          {bill.studentName} · Tagihan {monthLabel(bill.period)}
        </p>
        <p className="text-body font-bold text-grayscale-text-title">
          Sisa tagihan {formatRupiah(remaining)}
        </p>
      </div>

      {pending && (
        <AlertBanner
          status="warning"
          title="Tunggu pembayaran wali selesai"
          description={`Wali sedang membayar lewat aplikasi: transaksi ${pending.id} sebesar ${formatRupiah(pending.amount)} masih menunggu pembayaran${pending.expiresAt ? ` hingga ${format(pending.expiresAt, "d MMM, HH.mm", { locale: localeId })}` : ""}. Pembayaran tunai bisa dicatat setelah transaksi itu berhasil, gagal, atau kedaluwarsa agar dana tidak tertarik dua kali. Halaman ini diperbarui otomatis.`}
        />
      )}

      <form
        noValidate
        aria-label="Formulir pembayaran tagihan"
        onSubmit={(e) => e.preventDefault()}
        className="flex flex-col gap-ns-2xl lg:grid lg:grid-cols-2 lg:items-start lg:gap-x-ns-4xl"
      >
        <div className="contents lg:col-start-1 lg:row-start-1 lg:flex lg:flex-col lg:gap-ns-2xl">
          <Field>
            <FieldLabel htmlFor="amount">Nominal diterima</FieldLabel>
            <Input
              id="amount"
              value={formatRupiah(amount)}
              readOnly
              aria-describedby="amount-help"
              className="bg-grayscale-surface-subtitle"
            />
            <FieldDescription id="amount-help">
              Pembayaran dicatat penuh sebesar sisa tagihan.
            </FieldDescription>
          </Field>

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
            <FieldLabel htmlFor="method">Metode</FieldLabel>
            <Input
              id="method"
              value={MANUAL_METHOD}
              readOnly
              aria-describedby="method-help"
              className="bg-grayscale-surface-subtitle"
            />
            <FieldDescription id="method-help">
              Pembayaran tagihan diterima tunai langsung oleh pengelola LBB.
            </FieldDescription>
          </Field>
        </div>

        <FileUpload
          className="lg:col-start-2 lg:row-start-1"
          id="proof"
          label="Bukti pembayaran"
          accept={DOC_ACCEPT}
          helper="JPG, PNG, atau PDF · maks. 5 MB"
          file={doc.file}
          status={doc.status}
          progress={doc.progress}
          error={doc.status === "error" ? doc.error : errors.file}
          onSelect={selectFile}
          onRemove={removeFile}
        />
      </form>
    </DetailScreen>
  )
}

export { CatatPembayaranTagihan }
