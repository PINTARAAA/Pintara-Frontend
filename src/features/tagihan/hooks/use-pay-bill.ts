import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useNavigate, useSearchParams } from "react-router"

import { toast } from "@/components"
import {
  billQuery,
  createPayment,
  isPaymentConflictError,
  paymentResultQuery,
  pendingPaymentOf,
} from "@/features/tagihan/api"
import { getErrorMessage, queryKeys } from "@/lib/api"

function usePayBill(billId: string) {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const [params] = useSearchParams()

  return useMutation({
    mutationFn: (amount: number) =>
      createPayment(billId, amount, {
        simulateFailure: import.meta.env.DEV && params.get("hasil") === "gagal",
      }),
    networkMode: "always",
    onSuccess: (result) => {
      queryClient.setQueryData(billQuery(billId).queryKey, result.bill)
      queryClient.setQueryData(
        paymentResultQuery(result.payment.id).queryKey,
        result
      )
      void queryClient.invalidateQueries({ queryKey: queryKeys.tagihan.all })
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all })
    },
    onError: (error) => {
      void queryClient.invalidateQueries({
        queryKey: billQuery(billId).queryKey,
      })

      const pending = pendingPaymentOf(error)
      if (pending) {
        toast.info("Masih ada pembayaran yang belum selesai", {
          description:
            "Selesaikan pembayaran itu terlebih dahulu, atau tunggu hingga kedaluwarsa untuk membuat pembayaran baru.",
        })
        navigate(
          `/wali/tagihan/${pending.billId}/bayar?trx=${encodeURIComponent(pending.id)}`,
          { state: { openGateway: true } }
        )
        return
      }
      if (isPaymentConflictError(error)) {
        void queryClient.invalidateQueries({ queryKey: queryKeys.tagihan.all })
        toast.error("Pembayaran sedang diproses", {
          description:
            "Ada pembayaran lain untuk tagihan ini yang sedang diproses. Tunggu sebentar, lalu coba lagi. Tidak ada dana yang ditarik.",
        })
        return
      }

      toast.error("Pembayaran gagal dimulai", {
        description: `${getErrorMessage(error).replace(/\.?$/, ".")} Tidak ada dana yang ditarik.`,
      })
    },
  })
}

export { usePayBill }
