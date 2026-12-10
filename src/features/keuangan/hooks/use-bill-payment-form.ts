import * as React from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { isAfter, startOfDay } from "date-fns"

import { toast } from "@/components"
import {
  billRemaining,
  billStatus,
  MANUAL_METHOD,
  pendingGatewayPayment,
  recordManualPayment,
  studentBillQuery,
} from "@/features/keuangan/api"
import { EMPTY_DOC, type DocState } from "@/features/keuangan/lib"
import { validateDocumentation } from "@/features/presensi/api"
import { useGoBack } from "@/hooks"
import { getErrorMessage, queryKeys } from "@/lib/api"
import { formatRupiah } from "@/lib/format"
import type { StudentBill } from "@/types/keuangan"

type Errors = Partial<Record<"date" | "file", string>>

function useBillPaymentForm(bill: StudentBill) {
  const goBack = useGoBack()
  const queryClient = useQueryClient()
  const remaining = billRemaining(bill)
  const pending = pendingGatewayPayment(bill)

  const amount = remaining
  const [paidAt, setPaidAt] = React.useState<Date | null>(new Date())
  const [doc, setDoc] = React.useState<DocState>(EMPTY_DOC)
  const [errors, setErrors] = React.useState<Errors>({})
  const [checking, setChecking] = React.useState(false)

  const clear = (key: keyof Errors) =>
    setErrors((e) => ({ ...e, [key]: undefined }))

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
    if (doc.status === "uploading")
      next.file = "Tunggu hingga file selesai diunggah."
    else if (doc.status === "error") next.file = doc.error ?? "Unggahan gagal."
    setErrors(next)
    return Object.keys(next).length === 0
  }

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
      void queryClient.invalidateQueries({
        queryKey: queryKeys.laporanKeuangan.all,
      })
      const status = billStatus(updated)
      toast.success("Pembayaran tercatat", {
        description: `Tagihan ${bill.studentName} sekarang ${status === "lunas" ? "Lunas" : `Dibayar Sebagian, sisa ${formatRupiah(billRemaining(updated))}`}.`,
      })
      goBack()
    },
    onError: (error) => {
      if (doc.file) setDoc((d) => ({ ...d, status: "success", progress: 100 }))
      void queryClient.invalidateQueries({
        queryKey: studentBillQuery(bill.id).queryKey,
      })
      toast.error("Pembayaran gagal dicatat", {
        description: `${getErrorMessage(error).replace(/\.?$/, ".")} Isian Anda tetap tersimpan.`,
      })
    },
  })

  const removeFile = () => {
    setDoc(EMPTY_DOC)
    clear("file")
  }

  return {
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
  }
}

export { useBillPaymentForm }
