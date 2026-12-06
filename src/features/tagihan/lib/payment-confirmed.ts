/*
 * Penanda "transaksi ini sudah dibayar di Midtrans, tinggal konfirmasi BE".
 * Diisi saat popup Snap melaporkan sukses, saat wali menekan "Saya Sudah
 * Membayar", atau saat kembali dari halaman Snap dengan status settlement.
 * Hanya memengaruhi pesan di layar pembayaran; status sebenarnya selalu
 * dibaca dari BE. Disimpan per tab (sessionStorage) dan aman bila diblokir.
 */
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
    /* Tanpa penyimpanan, pesan hanya tampil sampai halaman dimuat ulang */
  }
}
