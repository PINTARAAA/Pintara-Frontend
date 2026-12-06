import * as React from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { format, isAfter, startOfDay } from "date-fns"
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
  type UploadStatus,
  Input,
  toast,
} from "@/components"
import {
  billRemaining,
  billStatus,
  MANUAL_METHOD,
  isReportNotFoundError,
  pendingGatewayPayment,
  recordManualPayment,
  studentBillQuery,
} from "@/features/keuangan/api"
import type { StudentBill } from "@/types/keuangan"
import { DOC_ACCEPT, validateDocumentation } from "@/features/presensi/api"
import { useGoBack } from "@/hooks"
import { getErrorMessage } from "@/lib/api"
import { formatRupiah } from "@/lib/format"

/*
 * P8 · Catat Pembayaran Manual · Figma "Laporan Keuangan / Catat pembayaran
 * manual".
 *
 * Ringkasan (siswa · tagihan bulan, sisa tagihan) → Nominal diterima (tetap
 * sebesar sisa tagihan) → Tanggal pembayaran (maks. hari ini) → Metode
 * (tetap "Tunai di LBB") → Bukti pembayaran (opsional; JPG/PNG/PDF maks.
 * 5 MB). Setelah tersimpan kembali ke Rincian Tagihan dengan toast.
 *
 * Nominal tidak bisa diubah: pembayaran tunai dicatat penuh sebesar sisa
 * tagihan, sama seperti pembayaran wali di aplikasi (tanpa bayar sebagian).
 *
 * Selama wali masih punya transaksi Midtrans "menunggu", penyimpanan
 * ditahan: satu pembayaran harus selesai (berhasil/gagal/kedaluwarsa)
 * sebelum pembayaran lain dicatat, agar dana tidak tertarik dua kali (BE
 * belum membatalkan transaksi itu, BE-1). Data diperiksa ulang berkala
 * (studentBillQuery) sehingga form terbuka otomatis, dan sekali lagi tepat
 * sebelum menyimpan: wali bisa memulai pembayaran Midtrans setelah halaman
 * ini dibuka (race condition TRX-20261206-0010/0011).
 *
 * Kesepakatan tim: wali membayar tunai langsung ke pengelola LBB, jadi opsi
 * "Transfer bank" dihapus dan metode tidak bisa dipilih. Riwayat lama yang
 * tercatat "Transfer bank" tetap tampil apa adanya.
 */
const monthLabel = (d: Date) => format(d, "MMMM yyyy", { locale: localeId })

type DocState = {
  file: File | null
  status: UploadStatus
  progress: number
  error: string | null
}
const EMPTY_DOC: DocState = {
  file: null,
  status: "idle",
  progress: 0,
  error: null,
}

/*
 * Wali bisa memulai pembayaran Midtrans kapan saja; BE belum mengirim event
 * realtime untuk itu (TL-23), jadi halaman ini memeriksa ulang tiap 5 detik
 * agar tombol Simpan cepat dinonaktifkan.
 */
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

type Errors = Partial<Record<"date" | "file", string>>

function PaymentForm({ bill }: { bill: StudentBill }) {
  const goBack = useGoBack()
  const queryClient = useQueryClient()
  const remaining = billRemaining(bill)
  /* Transaksi Midtrans yang belum selesai (lihat BE-1 di .docs/api-docs.md) */
  const pending = pendingGatewayPayment(bill)

  /* Nominal tetap: seluruh sisa tagihan */
  const amount = remaining
  const [paidAt, setPaidAt] = React.useState<Date | null>(new Date())
  const [doc, setDoc] = React.useState<DocState>(EMPTY_DOC)
  const [errors, setErrors] = React.useState<Errors>({})
  const [checking, setChecking] = React.useState(false)

  const clear = (key: keyof Errors) =>
    setErrors((e) => ({ ...e, [key]: undefined }))

  /* File divalidasi di sini; diunggah bersama pembayaran saat disimpan */
  const selectFile = (file: File) => {
    const invalid = validateDocumentation(file)
    if (invalid) {
      setDoc({ file, status: "error", progress: 0, error: invalid })
      return
    }
    clear("file")
    setDoc({ file, status: "success", progress: 100, error: null })
  }

  const validate = () => {
    const next: Errors = {}
    if (!paidAt) next.date = "Pilih tanggal pembayaran."
    else if (isAfter(startOfDay(paidAt), startOfDay(new Date())))
      next.date = "Tanggal pembayaran tidak boleh di masa depan."
    /* Bukti opsional, tetapi unggahan yang berjalan/gagal harus dibereskan */
    if (doc.status === "uploading")
      next.file = "Tunggu hingga file selesai diunggah."
    else if (doc.status === "error") next.file = doc.error ?? "Unggahan gagal."
    setErrors(next)
    return Object.keys(next).length === 0
  }

  /*
   * Ambil data tagihan terbaru tepat sebelum menyimpan. Bila wali baru saja
   * memulai pembayaran Midtrans, atau sisa tagihan berubah, batalkan; cache
   * diperbarui sehingga banner blokir/nominal baru langsung tampil.
   */
  const submit = async () => {
    if (!validate()) return
    setChecking(true)
    try {
      const fresh = await queryClient.fetchQuery({
        ...studentBillQuery(bill.id),
        staleTime: 0,
      })
      if (pendingGatewayPayment(fresh)) {
        toast.warning("Wali baru saja memulai pembayaran", {
          description:
            "Pembayaran tunai bisa dicatat setelah pembayaran wali selesai atau kedaluwarsa.",
        })
        return
      }
      if (billRemaining(fresh) !== amount) {
        toast.warning("Sisa tagihan berubah", {
          description: "Periksa nominal terbaru, lalu simpan lagi.",
        })
        return
      }
      save.mutate()
    } catch (error) {
      toast.error("Tagihan gagal diperiksa", {
        description: `${getErrorMessage(error).replace(/\.?$/, ".")} Coba lagi.`,
      })
    } finally {
      setChecking(false)
    }
  }

  const save = useMutation({
    mutationFn: () => {
      const proof = doc.file && doc.status === "success" ? doc.file : undefined
      /* Progres unggah bukti tampil di kotak file selama menyimpan */
      if (proof) setDoc((d) => ({ ...d, status: "uploading", progress: 0 }))
      return recordManualPayment(
        bill.id,
        {
          amount,
          paidAt: paidAt ?? new Date(),
          method: MANUAL_METHOD,
          proof,
        },
        (progress) => setDoc((d) => ({ ...d, progress }))
      )
    },
    networkMode: "always",
    onSuccess: (updated) => {
      void queryClient.invalidateQueries({ queryKey: ["laporan-keuangan"] })
      const status = billStatus(updated)
      toast.success("Pembayaran tercatat", {
        description: `Tagihan ${bill.studentName} sekarang ${status === "lunas" ? "Lunas" : `Dibayar Sebagian, sisa ${formatRupiah(billRemaining(updated))}`}.`,
      })
      /* Kembali ke Rincian Tagihan (layar sebelumnya) */
      goBack()
    },
    onError: (error) => {
      if (doc.file) setDoc((d) => ({ ...d, status: "success", progress: 100 }))
      /* Sisa tagihan mungkin sudah berubah (mis. 400 nominal tidak valid) */
      void queryClient.invalidateQueries({
        queryKey: studentBillQuery(bill.id).queryKey,
      })
      toast.error("Pembayaran gagal dicatat", {
        /* Pesan BE tidak selalu diakhiri titik */
        description: `${getErrorMessage(error).replace(/\.?$/, ".")} Isian Anda tetap tersimpan.`,
      })
    },
  })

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
          {/* Figma: Batal hanya ada di desktop */}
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
      <div className="gap-ns-2xs bg-grayscale-surface-subtitle px-ns-l py-ns-m flex flex-col rounded-(--comp-radius-md) leading-normal">
        <p className="text-caption text-grayscale-text-caption">
          {bill.studentName} · Tagihan {monthLabel(bill.period)}
        </p>
        <p className="text-body text-grayscale-text-title font-bold">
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
        /* Desktop: nominal · tanggal · metode di kiri, bukti di kanan */
        className="gap-ns-2xl lg:gap-x-ns-4xl flex flex-col lg:grid lg:grid-cols-2 lg:items-start"
      >
        <div className="lg:gap-ns-2xl contents lg:col-start-1 lg:row-start-1 lg:flex lg:flex-col">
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
          onRemove={() => {
            setDoc(EMPTY_DOC)
            clear("file")
          }}
        />
      </form>
    </DetailScreen>
  )
}

export { CatatPembayaranTagihan }
