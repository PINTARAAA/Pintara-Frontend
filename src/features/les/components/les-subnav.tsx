import { useLocation, useNavigate } from "react-router"

import { Tabs, TabsList, TabsTrigger } from "@/components"

/*
 * Sub-nav Les · Pencocokan | Penawaran | Jadwal untuk mobile, karena
 * sidebar bertingkat hanya tampil di desktop. Di desktop sub-nav ini
 * disembunyikan (lg:hidden) — navigasi lewat submenu sidebar.
 *
 * <LesSubnav /> diletakkan di `subheader` layar daftar Les dengan
 * `desktopSubheader="hidden"`.
 */
const ITEMS = [
  { value: "/pengelola/les/pencocokan", label: "Pencocokan" },
  { value: "/pengelola/les/penawaran", label: "Penawaran" },
  { value: "/pengelola/les/jadwal", label: "Jadwal" },
] as const

function LesSubnav() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const active =
    ITEMS.find((item) => pathname.startsWith(item.value))?.value ??
    ITEMS[0].value

  return (
    <Tabs
      value={active}
      onValueChange={(value) => navigate(value as string)}
      className="contents lg:hidden"
    >
      <TabsList className="border-grayscale-border-default -mb-ns-m w-full border-b *:-mb-px">
        {ITEMS.map((item) => (
          <TabsTrigger key={item.value} value={item.value}>
            {item.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  )
}

export { LesSubnav }
