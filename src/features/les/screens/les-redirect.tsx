import { Navigate, useSearchParams } from "react-router"

/*
 * /pengelola/les — tujuan menu "Les" di bottom navigation mobile dan
 * tautan lama berbasis ?tab=… (mis. dari notifikasi/backTo lama).
 * Diteruskan ke layar daftar yang sesuai; menu Pencocokan jadi bawaan.
 */
const TAB_ROUTES: Record<string, string> = {
  pencocokan: "/pengelola/les/pencocokan",
  penawaran: "/pengelola/les/penawaran",
  jadwal: "/pengelola/les/jadwal",
}

function LesRedirect() {
  const [params] = useSearchParams()
  const target = TAB_ROUTES[params.get("tab") ?? ""] ?? TAB_ROUTES.pencocokan
  return <Navigate to={target} replace />
}

export { LesRedirect }
