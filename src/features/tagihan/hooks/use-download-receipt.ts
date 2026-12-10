import { useMutation } from "@tanstack/react-query"

import { toast } from "@/components"
import { downloadReceipt } from "@/features/tagihan/lib"

type ReceiptSource = Parameters<typeof downloadReceipt>[0]

function useDownloadReceipt(result: ReceiptSource | undefined) {
  const receipt = useMutation({
    mutationFn: () => downloadReceipt(result!),
    onError: () =>
      toast.error("Kuitansi gagal dibuat", {
        description: "Periksa koneksi Anda, lalu coba lagi.",
        action: { label: "Coba lagi", onClick: () => receipt.mutate() },
      }),
  })
  return receipt
}

export { useDownloadReceipt }
