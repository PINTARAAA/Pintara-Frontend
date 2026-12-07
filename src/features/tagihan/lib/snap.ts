/*
 * Midtrans Snap (mode PAYMENT_PROVIDER=midtrans di BE).
 *
 * snap.js dimuat sekali saat dibutuhkan dengan client key dari
 * VITE_MIDTRANS_CLIENT_KEY (kunci publik, aman di FE). Sandbox/produksi
 * mengikuti VITE_MIDTRANS_IS_PRODUCTION. Tanpa client key, atau bila skrip
 * gagal dimuat, pembayaran dibuka lewat `paymentUrl` (halaman Snap hosted)
 * di tab yang sama, sehingga redirect PAYMENT_FINISH_URL dari Midtrans
 * kembali ke PINTARA (/wali/pembayaran/selesai) di tab itu juga.
 *
 * Hasil popup hanya petunjuk untuk UI: status transaksi tetap dibaca dari
 * BE (GET /wali/pembayaran/:trxId), yang diperbarui webhook Midtrans atau
 * job rekonsiliasi BE tiap 5 menit.
 */

type SnapResult = "success" | "pending" | "error" | "close"

type SnapCallbacks = {
  onSuccess?: (result: unknown) => void
  onPending?: (result: unknown) => void
  onError?: (result: unknown) => void
  onClose?: () => void
}

declare global {
  interface Window {
    snap?: {
      pay: (token: string, callbacks?: SnapCallbacks) => void
      hide?: () => void
    }
  }
}

const CLIENT_KEY = import.meta.env.VITE_MIDTRANS_CLIENT_KEY as
  | string
  | undefined
const IS_PRODUCTION = import.meta.env.VITE_MIDTRANS_IS_PRODUCTION === "true"
const SNAP_URL = IS_PRODUCTION
  ? "https://app.midtrans.com/snap/snap.js"
  : "https://app.sandbox.midtrans.com/snap/snap.js"

let loading: Promise<void> | null = null

function loadSnap() {
  if (window.snap) return Promise.resolve()
  if (!CLIENT_KEY) return Promise.reject(new Error("Client key belum diatur"))
  loading ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement("script")
    script.src = SNAP_URL
    script.async = true
    script.dataset.clientKey = CLIENT_KEY
    script.onload = () => resolve()
    script.onerror = () => {
      loading = null
      script.remove()
      reject(new Error("Snap gagal dimuat"))
    }
    document.head.appendChild(script)
  })
  return loading
}

/* Tutup popup Snap yang sedang terbuka (mis. tagihan sudah lunas) */
export function closeMidtransPopup() {
  try {
    window.snap?.hide?.()
  } catch {
    /* Popup tidak terbuka */
  }
}

/* Halaman Snap hosted sebagai cadangan (tab yang sama) */
function openHosted(paymentUrl: string) {
  window.location.assign(paymentUrl)
}

/*
 * Buka pembayaran Midtrans: popup Snap bila bisa, selain itu halaman hosted.
 * Resolve saat popup ditutup/selesai ("hosted" bila pindah ke halaman Snap).
 */
export async function openMidtransPayment({
  token,
  paymentUrl,
}: {
  token?: string | null
  paymentUrl?: string | null
}): Promise<SnapResult | "hosted"> {
  if (token) {
    try {
      await loadSnap()
      return await new Promise<SnapResult>((resolve) =>
        window.snap!.pay(token, {
          onSuccess: () => resolve("success"),
          onPending: () => resolve("pending"),
          onError: () => resolve("error"),
          onClose: () => resolve("close"),
        })
      )
    } catch {
      /* Lanjut ke halaman hosted */
    }
  }
  if (paymentUrl) {
    openHosted(paymentUrl)
    return "hosted"
  }
  throw new Error("Tautan pembayaran tidak tersedia")
}
