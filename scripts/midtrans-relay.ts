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
const FINAL = new Set([
  "settlement",
  "capture",
  "expire",
  "cancel",
  "deny",
  "failure",
])

const time = () => new Date().toLocaleTimeString("id-ID", { hour12: false })
const log = (message: string) => console.log(`[${time()}] ${message}`)

function fail(message: string): never {
  console.error(`midtrans-relay: ${message}`)
  process.exit(1)
}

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
  fail('PAYMENT_PROVIDER di .env BE bukan "midtrans"')
if (!serverKey) fail("MIDTRANS_SERVER_KEY di .env BE kosong")
if (isProduction || env.NODE_ENV === "production")
  fail("relay hanya untuk sandbox/pengembangan, bukan produksi")
if (!env.DATABASE_URL) fail("DATABASE_URL di .env BE kosong")

const apiBase =
  env.MIDTRANS_API_BASE_URL?.trim() || "https://api.sandbox.midtrans.com"
const backendUrl =
  process.env.MIDTRANS_RELAY_BE_URL ?? `http://localhost:${env.PORT || 4000}`

const databaseUrl = new URL(env.DATABASE_URL)
databaseUrl.search = ""
const db = new SQL(databaseUrl.toString())

const authHeader = `Basic ${Buffer.from(`${serverKey}:`).toString("base64")}`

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
    .update(
      `${body.order_id}${body.status_code}${body.gross_amount}${serverKey}`
    )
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
