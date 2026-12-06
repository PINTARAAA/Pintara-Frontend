import { useNavigate } from "react-router"

import { Button } from "@/components"
import { remainingOf } from "@/features/tagihan/api"
import { formatRupiah } from "@/lib/format"
import type { Bill } from "@/types/tagihan"

import { usePayBill } from "./use-pay-bill"

/*
 * Tombol "Bayar Rp…" (sisa tagihan). Masukan meeting: tidak ada lagi
 * halaman konfirmasi nominal; tombol langsung memulai pembayaran penuh lalu
 * membuka layar hasil /wali/tagihan/:id/bayar?trx=….
 */
function PayButton({ bill, className }: { bill: Bill; className?: string }) {
  const navigate = useNavigate()
  const pay = usePayBill(bill.id)
  const remaining = remainingOf(bill)

  return (
    <Button
      className={className}
      disabled={pay.isPending}
      onClick={() =>
        pay.mutate(remaining, {
          onSuccess: (result) =>
            navigate(
              `/wali/tagihan/${bill.id}/bayar?trx=${encodeURIComponent(result.payment.id)}`
            ),
        })
      }
    >
      {pay.isPending ? "Memproses…" : `Bayar ${formatRupiah(remaining)}`}
    </Button>
  )
}

export { PayButton }
