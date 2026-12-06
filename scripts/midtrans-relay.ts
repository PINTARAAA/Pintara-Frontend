/*
 * Relay notifikasi Midtrans · KHUSUS PENGEMBANGAN LOKAL
 *
 * Midtrans tidak bisa mengirim webhook ke localhost, sehingga BE baru tahu
 * pembayaran sukses lewat job rekonsiliasi tiap 5 menit (TL-19). Skrip ini
 * menggantikan webhook itu:
 *
 *   1. tiap beberapa detik membaca transaksi Midtrans berstatus "menunggu"
 *      dari DB lokal BE;
 *   2. menanyakan statusnya ke API Midtrans (GET /v2/:orderId/status);
 *   3. bila status sudah final (settlement, capture, expire, cancel, deny,
 *      failure), meneruskan data status itu ke webhook BE
 *      (POST /publik/pembayaran/midtrans) dengan signature_key
 *      sha512(order_id + status_code + gross_amount + server key), sama
 *      seperti yang diverifikasi BE (midtrans.gateway.ts, verifySignature).
 *
 * BE memprosesnya lewat jalur webhook resmi, lalu layar pembayaran FE
 * (polling 5 detik) langsung berubah. Kode BE tidak diubah.
 *
 * Konfigurasi dibaca saat berjalan dari .env BE (default
 * ../Pintara-Backend/.env); tidak ada kunci yang disimpan di repo ini.
 *
 *   bun run midtrans:relay
 *
 * Variabel opsional:
 *   MIDTRANS_RELAY_BE_ENV    path .env BE
 *   MIDTRANS_RELAY_BE_URL    URL BE (default http://localhost:<PORT BE>)
 *   MIDTRANS_RELAY_INTERVAL  jeda antarpemeriksaan dalam ms (default 3000)
 */
import { SQL } from "bun"
import { createHash } from "node:crypto"
import { existsSync, readFileSync } from "node:fs"
import { dirname, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const ENV_PATH = resolve(
  process.env.MIDTRANS_RELAY_BE_ENV ??
    resolve(ROOT, "..", "Pintara-Backend", ".env")
)
const INTERVAL = Number(process.env.MIDTRANS_RELAY_INTERVAL ?? 3_000)
/* Status Midtrans yang sudah final dan perlu diteruskan ke BE */
const FINAL = new Set([
  "settlement",
  "capture",
  "expire",
  "cancel",
  "deny",
  "failure",
])

const time = () =>
  new Date().toLocaleTimeString("id-ID", { hour12: false })
const log = (message: string) => console.log(`[${time()}] ${message}`)

function fail(message: string): never {
  console.error(`midtrans-relay: ${message}`)
  process.exit(1)
}

/* Pembaca .env sederhana: KEY=VALUE, abaikan komentar & tanda kutip */
function readEnv(path: string) {
  if (!existsSync(path)) fail(`.env BE tidak ditemukan di ${path}`)
  const env: Record<string, string> = {}
  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    const match = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(line)
    if (!match) continue
    env[match[1]] = match[2].replace(/^(['"])(.*)\1$/, "$2").trim()
  }
  return env
}

const env = readEnv(ENV_PATH)
const serverKey = env.MIDTRANS_SERVER_KEY
const isProduction = env.MIDTRANS_IS_PRODUCTION === "true"

if (env.PAYMENT_PROVIDER !== "midtrans")
  fail("PAYMENT_PROVIDER di .env BE bukan \"midtrans\"")
if (!serverKey) fail("MIDTRANS_SERVER_KEY di .env BE kosong")
if (isProduction || env.NODE_ENV === "production")
  fail("relay hanya untuk sandbox/pengembangan, bukan produksi")
if (!env.DATABASE_URL) fail("DATABASE_URL di .env BE kosong")

const apiBase =
  env.MIDTRANS_API_BASE_URL?.trim() || "https://api.sandbox.midtrans.com"
const backendUrl =
  process.env.MIDTRANS_RELAY_BE_URL ?? `http://localhost:${env.PORT || 4000}`

/* Prisma menambah ?schema=public; klien SQL Bun tidak memerlukannya */
const databaseUrl = new URL(env.DATABASE_URL)
databaseUrl.search = ""
const db = new SQL(databaseUrl.toString())

const authHeader = `Basic ${Buffer.from(`${serverKey}:`).toString("base64")}`

/* Status yang sudah diteruskan, agar tidak dikirim berulang bila BE menolak */
const forwarded = new Map<string, string>()

async function pendingOrders() {
  const rows: { orderId: string }[] = await db`
    select "externalId" as "orderId"
    from "PaymentTransaction"
    where provider = 'midtrans'
      and status = 'menunggu'
      and "externalId" is not null
      and ("expiresAt" is null or "expiresAt" > now() - interval '10 minutes')
    order by "createdAt" desc
    limit 20
  `
  return rows.map((row) => row.orderId)
}

async function midtransStatus(orderId: string) {
  const response = await fetch(
    `${apiBase}/v2/${encodeURIComponent(orderId)}/status`,
    {
      headers: { Accept: "application/json", Authorization: authHeader },
      signal: AbortSignal.timeout(15_000),
    }
  )
  if (response.status === 404) return null
  if (!response.ok) throw new Error(`Midtrans HTTP ${response.status}`)
  return (await response.json()) as Record<string, unknown>
}

async function forward(orderId: string, status: Record<string, unknown>) {
  const body = {
    ...status,
    order_id: String(status.order_id ?? orderId),
    status_code: String(status.status_code ?? ""),
    gross_amount: String(status.gross_amount ?? ""),
  }
  const signature = createHash("sha512")
    .update(`${body.order_id}${body.status_code}${body.gross_amount}${serverKey}`)
    .digest("hex")
  const response = await fetch(`${backendUrl}/publik/pembayaran/midtrans`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...body, signature_key: signature }),
    signal: AbortSignal.timeout(15_000),
  })
  const text = await response.text()
  return { ok: response.ok, status: response.status, text: text.slice(0, 200) }
}

let lastError = ""

async function tick() {
  try {
    const orders = await pendingOrders()
    for (const orderId of orders) {
      const status = await midtransStatus(orderId)
      const transactionStatus = String(status?.transaction_status ?? "")
      if (!status || !FINAL.has(transactionStatus)) continue
      if (forwarded.get(orderId) === transactionStatus) continue
      const result = await forward(orderId, status)
      forwarded.set(orderId, transactionStatus)
      log(
        `${orderId} ${transactionStatus} → BE ${result.status}${result.ok ? "" : ` ${result.text}`}`
      )
    }
    if (lastError) log("tersambung kembali")
    lastError = ""
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    /* Laporkan sekali sampai pulih, mis. BE atau DB belum jalan */
    if (message !== lastError) log(`gagal: ${message}`)
    lastError = message
  } finally {
    setTimeout(tick, INTERVAL)
  }
}

process.on("SIGINT", () => {
  void db.close().finally(() => process.exit(0))
})

log(
  `relay Midtrans aktif · cek tiap ${INTERVAL / 1000} dtk · BE ${backendUrl} · API ${apiBase}`
)
void tick()
