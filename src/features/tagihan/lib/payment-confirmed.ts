const CONFIRMED_KEY = "pintara:pembayaran-dibayar"

export function readConfirmedPayment() {
  try {
    return window.sessionStorage.getItem(CONFIRMED_KEY)
  } catch {
    return null
  }
}

export function saveConfirmedPayment(trxId: string) {
  try {
    window.sessionStorage.setItem(CONFIRMED_KEY, trxId)
  } catch {
  }
}
