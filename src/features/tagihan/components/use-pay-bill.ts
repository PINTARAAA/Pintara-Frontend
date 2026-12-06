import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useSearchParams } from "react-router"

import { toast } from "@/components"
import {
  billQuery,
  createPayment,
  paymentResultQuery,
} from "@/features/tagihan/api"
import { getErrorMessage } from "@/lib/api"

/*
 * Mulai pembayaran penuh satu tagihan (POST /wali/tagihan/:id/bayar).
 * Berhasil → cache tagihan & hasil transaksi diisi agar layar hasil tidak
 * memuat ulang; gagal dimulai → toast, tidak ada dana yang ditarik.
 * Hanya development: ?hasil=gagal mensimulasikan transaksi kedaluwarsa.
 */
function usePayBill(billId: string) {
  const queryClient = useQueryClient()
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
      void queryClient.invalidateQueries({ queryKey: ["tagihan"] })
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] })
    },
    onError: (error) => {
      /* Sisa tagihan mungkin sudah berubah (mis. 400 nominal tidak valid) */
      void queryClient.invalidateQueries({ queryKey: billQuery(billId).queryKey })
      toast.error("Pembayaran gagal dimulai", {
        /* Pesan BE tidak selalu diakhiri titik */
        description: `${getErrorMessage(error).replace(/\.?$/, ".")} Tidak ada dana yang ditarik.`,
      })
    },
  })
}

export { usePayBill }
