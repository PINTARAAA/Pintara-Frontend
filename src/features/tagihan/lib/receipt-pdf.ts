import { format } from "date-fns"
import { id as localeId } from "date-fns/locale"

import { formatRupiah } from "@/lib/format"
import type { PaymentResult } from "@/types/tagihan"

import { formatPeriod } from "./format"

/*
 * Kuitansi PDF dibuat di FE (A5 tegak) dari data GET /wali/pembayaran/:trxId,
 * menggantikan PDF polos dari GET /wali/pembayaran/:trxId/kuitansi.
 *
 * Susunan: kop biru (PINTARA · nomor kuitansi) → status + tanggal bayar →
 * "Rincian transaksi" (label kiri, nilai kanan) → "Rincian biaya" (tabel
 * mapel · sesi · tarif · subtotal, lalu total, dibayar sebelumnya, dibayar
 * transaksi ini, sisa) → kotak "Jumlah dibayar" + terbilang → catatan kaki.
 *
 * jsPDF dimuat dinamis supaya hanya diunduh saat wali menekan Unduh
 * Kuitansi. Font standar Helvetica (WinAnsi): hindari karakter di luar
 * Latin-1 selain "·" dan "–".
 */

type Rgb = [number, number, number]

/* Warna dari src/styles/tokens.css (tema terang) */
const PRIMARY: Rgb = [37, 87, 214] // primary-500
const PRIMARY_SOFT: Rgb = [238, 241, 254] // antara primary-100 dan putih
const TITLE: Rgb = [17, 17, 17]
const CAPTION: Rgb = [65, 93, 131] // neutral-800
const BORDER: Rgb = [221, 229, 241] // neutral-500
const SURFACE: Rgb = [243, 246, 251] // neutral-300
const SUCCESS: Rgb = [22, 163, 74]
const SUCCESS_SOFT: Rgb = [232, 246, 237]
const WHITE: Rgb = [255, 255, 255]

const PAGE_W = 148
const PAGE_H = 210
const MARGIN = 14
const RIGHT = PAGE_W - MARGIN
const CONTENT_W = PAGE_W - MARGIN * 2
const FOOTER_SPACE = 22

const dateTime = (date: Date) =>
  format(date, "d MMMM yyyy, HH.mm", { locale: localeId })

/* ---------- Terbilang ---------- */

const UNITS = [
  "",
  "satu",
  "dua",
  "tiga",
  "empat",
  "lima",
  "enam",
  "tujuh",
  "delapan",
  "sembilan",
  "sepuluh",
  "sebelas",
]

const join = (head: string, tail: string) => (tail ? `${head} ${tail}` : head)

function spell(n: number): string {
  if (n < 12) return UNITS[n]
  if (n < 20) return `${spell(n - 10)} belas`
  if (n < 100) return join(`${spell(Math.floor(n / 10))} puluh`, spell(n % 10))
  if (n < 200) return join("seratus", spell(n - 100))
  if (n < 1_000) return join(`${spell(Math.floor(n / 100))} ratus`, spell(n % 100))
  if (n < 2_000) return join("seribu", spell(n - 1_000))
  if (n < 1_000_000)
    return join(`${spell(Math.floor(n / 1_000))} ribu`, spell(n % 1_000))
  if (n < 1_000_000_000)
    return join(
      `${spell(Math.floor(n / 1_000_000))} juta`,
      spell(n % 1_000_000)
    )
  return join(
    `${spell(Math.floor(n / 1_000_000_000))} miliar`,
    spell(n % 1_000_000_000)
  )
}

/* 300000 → "Tiga ratus ribu rupiah" */
export function terbilang(amount: number) {
  const n = Math.max(0, Math.round(amount))
  const words = n === 0 ? "nol" : spell(n)
  return `${words.charAt(0).toUpperCase()}${words.slice(1)} rupiah`
}

/* ---------- PDF ---------- */

export function receiptFileName(result: PaymentResult) {
  return `Kuitansi_${result.payment.number ?? result.payment.id}.pdf`
}

export async function buildReceiptPdf(result: PaymentResult) {
  const { jsPDF } = await import("jspdf")
  const { payment, bill } = result
  const doc = new jsPDF({ unit: "mm", format: "a5", orientation: "portrait" })

  const number = payment.number ?? payment.id
  const paidAt = payment.paidAt ?? payment.createdAt
  const balanceAfter =
    payment.balanceAfter ?? Math.max(bill.total - bill.paid, 0)
  const paidBefore = Math.max(bill.total - payment.amount - balanceAfter, 0)

  const color = (rgb: Rgb) => doc.setTextColor(...rgb)
  const font = (size: number, style: "normal" | "bold" | "italic" = "normal") =>
    doc.setFont("helvetica", style).setFontSize(size)
  const line = (y: number, rgb: Rgb = BORDER) => {
    doc.setDrawColor(...rgb).setLineWidth(0.2)
    doc.line(MARGIN, y, RIGHT, y)
  }

  let y = 0
  /* Halaman baru bila blok setinggi `height` tidak muat */
  const ensure = (height: number) => {
    if (y + height <= PAGE_H - FOOTER_SPACE) return
    doc.addPage()
    y = MARGIN
  }

  /* Kop */
  doc.setFillColor(...PRIMARY).rect(0, 0, PAGE_W, 26, "F")
  color(WHITE)
  font(17, "bold").text("PINTARA", MARGIN, 12.5)
  font(8).text("Lembaga Bimbingan Belajar Jelajah Ilmu", MARGIN, 18.5)
  font(13, "bold").text("KUITANSI", RIGHT, 12.5, { align: "right" })
  font(8).text(number, RIGHT, 18.5, { align: "right" })
  y = 35

  /* Status transaksi + tanggal bayar */
  const status = "PEMBAYARAN BERHASIL"
  font(7.5, "bold")
  const chipW = doc.getTextWidth(status) + 8
  doc.setFillColor(...SUCCESS_SOFT).roundedRect(MARGIN, y - 4.5, chipW, 7, 3.5, 3.5, "F")
  color(SUCCESS)
  doc.text(status, MARGIN + 4, y)
  color(CAPTION)
  font(7.5).text("Tanggal bayar", RIGHT, y - 2, { align: "right" })
  color(TITLE)
  font(9, "bold").text(dateTime(paidAt), RIGHT, y + 2.5, { align: "right" })
  y += 10

  const sectionTitle = (title: string) => {
    ensure(12)
    color(CAPTION)
    font(7.5, "bold").text(title.toUpperCase(), MARGIN, y, { charSpace: 0.3 })
    y += 2.5
    line(y, TITLE)
    y += 1
  }

  /* Rincian transaksi */
  sectionTitle("Rincian transaksi")
  const details: [string, string][] = [
    ["Nomor transaksi", number],
    ["Siswa", bill.studentName || payment.studentName || "-"],
    ["Tagihan", `${formatPeriod(bill.period)} · ${bill.number}`],
    ["Metode", payment.method],
    [
      "Dicatat oleh",
      payment.source === "pengelola" ? "Pengelola LBB" : "Pembayaran di aplikasi",
    ],
  ]
  for (const [label, value] of details) {
    ensure(6.5)
    y += 4.6
    color(CAPTION)
    font(8.5).text(label, MARGIN, y)
    color(TITLE)
    font(8.5, "bold").text(value, RIGHT, y, { align: "right" })
    y += 1.9
    line(y)
  }
  y += 7

  /* Rincian biaya */
  sectionTitle("Rincian biaya")
  const col = {
    subject: MARGIN + 2,
    sessions: MARGIN + 66,
    rate: MARGIN + 92,
    subtotal: RIGHT - 2,
  }
  ensure(8)
  doc.setFillColor(...SURFACE).rect(MARGIN, y, CONTENT_W, 7, "F")
  color(CAPTION)
  font(7.5, "bold")
  doc.text("Mata pelajaran", col.subject, y + 4.7)
  doc.text("Sesi", col.sessions, y + 4.7, { align: "right" })
  doc.text("Tarif", col.rate, y + 4.7, { align: "right" })
  doc.text("Subtotal", col.subtotal, y + 4.7, { align: "right" })
  y += 7

  for (const item of bill.items) {
    font(8.5)
    const lines: string[] = doc.splitTextToSize(item.subject, 58)
    const rowH = Math.max(7, lines.length * 4 + 3)
    ensure(rowH)
    const baseline = y + 4.8
    color(TITLE)
    doc.text(lines, col.subject, baseline)
    doc.text(String(item.sessions), col.sessions, baseline, { align: "right" })
    doc.text(formatRupiah(item.unitPrice), col.rate, baseline, { align: "right" })
    font(8.5, "bold").text(
      formatRupiah(item.sessions * item.unitPrice),
      col.subtotal,
      baseline,
      { align: "right" }
    )
    y += rowH
    line(y)
  }

  const totals: [string, string][] = [
    ["Total tagihan", formatRupiah(bill.total)],
    ...(paidBefore > 0
      ? ([["Dibayar sebelumnya", `-${formatRupiah(paidBefore)}`]] as [string, string][])
      : []),
    ["Dibayar transaksi ini", `-${formatRupiah(payment.amount)}`],
  ]
  y += 2
  for (const [label, value] of totals) {
    ensure(5.5)
    y += 4.2
    color(CAPTION)
    font(8.5).text(label, col.rate - 30, y)
    color(TITLE)
    font(8.5, "bold").text(value, col.subtotal, y, { align: "right" })
    y += 1.3
  }
  ensure(9)
  y += 2
  doc.setDrawColor(...BORDER).setLineWidth(0.2)
  doc.line(col.rate - 30, y, RIGHT, y)
  y += 5
  color(TITLE)
  font(9, "bold").text("Sisa tagihan", col.rate - 30, y)
  font(9, "bold").text(formatRupiah(balanceAfter), col.subtotal, y, {
    align: "right",
  })
  y += 6

  /* Jumlah dibayar + terbilang */
  font(8, "italic")
  const words: string[] = doc.splitTextToSize(
    `Terbilang: ${terbilang(payment.amount)}`,
    CONTENT_W - 10
  )
  const boxH = 18 + words.length * 3.8
  ensure(boxH)
  doc.setFillColor(...PRIMARY_SOFT).setDrawColor(...PRIMARY).setLineWidth(0.3)
  doc.roundedRect(MARGIN, y, CONTENT_W, boxH, 2.5, 2.5, "FD")
  color(CAPTION)
  font(8).text("Jumlah dibayar", MARGIN + 5, y + 6.5)
  color(PRIMARY)
  font(18, "bold").text(formatRupiah(payment.amount), MARGIN + 5, y + 14)
  color(CAPTION)
  font(8, "italic").text(words, MARGIN + 5, y + 19.5)
  y += boxH

  /* Catatan kaki di setiap halaman */
  const pages = doc.getNumberOfPages()
  for (let page = 1; page <= pages; page += 1) {
    doc.setPage(page)
    const footY = PAGE_H - 14
    line(footY - 5)
    color(CAPTION)
    font(7).text(
      "Kuitansi ini dibuat otomatis oleh PINTARA dan sah tanpa tanda tangan.",
      PAGE_W / 2,
      footY,
      { align: "center" }
    )
    font(7).text(
      `Dicetak ${dateTime(new Date())}${pages > 1 ? ` · Halaman ${page} dari ${pages}` : ""}`,
      PAGE_W / 2,
      footY + 4,
      { align: "center" }
    )
  }

  return doc
}

/* Buat lalu unduh kuitansi */
export async function downloadReceipt(result: PaymentResult) {
  const doc = await buildReceiptPdf(result)
  doc.save(receiptFileName(result))
}
