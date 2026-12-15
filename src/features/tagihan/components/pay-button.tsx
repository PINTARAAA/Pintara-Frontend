import { useNavigate } from "react-router"

import { Button } from "@/components"
import { remainingOf } from "@/features/tagihan/api"
import { formatRupiah } from "@/lib/format"
import type { Bill } from "@/types/tagihan"

import { usePayBill } from "@/features/tagihan/hooks"

function PayButton({
  bill,
  className,
  size,
}: {
  bill: Bill
  className?: string
  size?: "sm"
}) {
  const navigate = useNavigate()
  const pay = usePayBill(bill.id)
  const remaining = remainingOf(bill)

  return (
    <Button
      size={size}
      className={className}
      disabled={pay.isPending}
      onClick={() =>
        pay.mutate(remaining, {
          onSuccess: (result) =>
            navigate(
              `/wali/tagihan/${bill.id}/bayar?trx=${encodeURIComponent(result.payment.id)}`,
              {
                state: {
                  openGateway: result.payment.status === "menunggu",
                },
              }
            ),
        })
      }
    >
      {pay.isPending ? "Memproses…" : `Bayar ${formatRupiah(remaining)}`}
    </Button>
  )
}

export { PayButton }
