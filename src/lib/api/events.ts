import { getAccessToken } from "./auth-token"

/*
 * Stream SSE per pengguna (temuan #51) · GET /events.
 *
 * Memakai fetch (bukan EventSource) agar header Authorization terkirim.
 * Event dari BE:
 *   event: notification · data: { id?, kind, title, body, to, createdAt }
 *   event: invalidate   · data: { scope }   (mis. "jadwal")
 * Baris komentar (": ping", ": connected") diabaikan.
 *
 * Stream disambung ulang dengan backoff (1 dtk → maks. 30 dtk) bila putus.
 * 401 menghentikan stream: sesi sudah berakhir, polling yang menangani.
 */

export type ServerEvent = {
  event: string
  data: Record<string, unknown>
}

type StreamOptions = {
  onEvent: (event: ServerEvent) => void
  /* true saat stream tersambung, false saat putus/berhenti */
  onStatusChange?: (connected: boolean) => void
}

const MAX_BACKOFF_MS = 30_000

function parseBlock(block: string): ServerEvent | null {
  let event = "message"
  const data: string[] = []
  for (const line of block.split("\n")) {
    if (!line || line.startsWith(":")) continue
    const colon = line.indexOf(":")
    const field = colon === -1 ? line : line.slice(0, colon)
    const value = colon === -1 ? "" : line.slice(colon + 1).replace(/^ /, "")
    if (field === "event") event = value
    else if (field === "data") data.push(value)
  }
  if (data.length === 0) return null
  try {
    return { event, data: JSON.parse(data.join("\n")) as ServerEvent["data"] }
  } catch {
    return null
  }
}

/* Buka stream; kembalikan fungsi penutup */
export function openEventStream({
  onEvent,
  onStatusChange,
}: StreamOptions): () => void {
  const controller = new AbortController()
  const url = new URL("/events", import.meta.env.VITE_API_URL ?? window.location.origin)
  let backoff = 1_000
  let stopped = false

  const connect = async () => {
    while (!stopped) {
      const token = getAccessToken()
      if (!token) break
      try {
        const response = await fetch(url, {
          headers: {
            Accept: "text/event-stream",
            Authorization: `Bearer ${token}`,
          },
          signal: controller.signal,
        })
        if (response.status === 401) break
        if (!response.ok || !response.body) throw new Error(`SSE ${response.status}`)

        onStatusChange?.(true)
        backoff = 1_000
        const reader = response.body
          .pipeThrough(new TextDecoderStream())
          .getReader()
        let buffer = ""
        for (;;) {
          const { value, done } = await reader.read()
          if (done) break
          buffer += value.replace(/\r\n?/g, "\n")
          let end = buffer.indexOf("\n\n")
          while (end !== -1) {
            const parsed = parseBlock(buffer.slice(0, end))
            buffer = buffer.slice(end + 2)
            if (parsed) onEvent(parsed)
            end = buffer.indexOf("\n\n")
          }
        }
      } catch {
        if (controller.signal.aborted) break
      }
      onStatusChange?.(false)
      if (stopped) break
      await new Promise((resolve) => setTimeout(resolve, backoff))
      backoff = Math.min(backoff * 2, MAX_BACKOFF_MS)
    }
    onStatusChange?.(false)
  }

  void connect()
  return () => {
    stopped = true
    controller.abort()
  }
}
