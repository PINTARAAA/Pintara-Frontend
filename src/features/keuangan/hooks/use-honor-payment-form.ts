import * as React from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { isAfter, startOfDay } from "date-fns"
import { useParams } from "react-router"

import { toast } from "@/components"
import { recordHonorPayment } from "@/features/keuangan/api"
import { EMPTY_DOC, type DocState } from "@/features/keuangan/lib"
import { validateDocumentation } from "@/features/presensi/api"
import { useGoBack } from "@/hooks"
import { getErrorMessage, queryKeys } from "@/lib/api"
import { formatRupiah } from "@/lib/format"
import type { HonorDetail, HonorPaymentMethod } from "@/types/keuangan"

type Errors = Partial<Record<"date" | "amount" | "file", string>>

function useHonorPaymentForm(
  honor: HonorDetail,
  onSaved: (honor: HonorDetail) => void
) {
  const queryClient = useQueryClient()
  const goBack = useGoBack()
  const { month = "", tutorId = "" } = useParams()
  const remaining = honor.total - (honor.payment?.amount ?? 0)

  const [method, setMethod] = React.useState<HonorPaymentMethod>(honor.method)
  const [paidAt, setPaidAt] = React.useState<Date | null>(new Date())
  const [amount, setAmount] = React.useState(remaining)
  const [doc, setDoc] = React.useState<DocState>(EMPTY_DOC)
  const [errors, setErrors] = React.useState<Errors>({})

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
    if (amount <= 0) next.amount = "Nominal dibayar wajib diisi."
    else if (amount > remaining)
      next.amount = `Nominal melebihi sisa honor ${formatRupiah(remaining)}.`
    if (doc.status === "idle") next.file = "Unggah bukti pembayaran."
    else if (doc.status === "uploading")
      next.file = "Tunggu hingga file selesai diunggah."
    else if (doc.status === "error") next.file = doc.error ?? "Unggahan gagal."
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const save = useMutation({
    mutationFn: (proof: File) => {
      setDoc((d) => ({ ...d, status: "uploading", progress: 0 }))
      return recordHonorPayment(
        month,
        tutorId,
        {
          method,
          paidAt: paidAt ?? new Date(),
          amount: amount + (honor.payment?.amount ?? 0),
          proof,
        },
        (progress) => setDoc((d) => ({ ...d, progress }))
      )
    },
    networkMode: "always",
    onSuccess: (updated) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.honor.all })
      void queryClient.invalidateQueries({
        queryKey: queryKeys.laporanKeuangan.all,
      })
      onSaved(updated)
    },
    onError: (error) => {
      setDoc((d) => ({ ...d, status: "success", progress: 100 }))
      toast.error("Pembayaran gagal dicatat", {
        description: `${getErrorMessage(error).replace(/\.?$/, ".")} Isian Anda tetap tersimpan.`,
      })
    },
  })

  const removeFile = () => setDoc(EMPTY_DOC)

  return {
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
  }
}

export { useHonorPaymentForm }
