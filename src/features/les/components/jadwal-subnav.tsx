import { useLocation, useNavigate } from "react-router"

import { Tabs, TabsList, TabsTrigger } from "@/components"

const ITEMS = [
  { value: "/pengelola/les/jadwal", label: "Jadwal Aktif", exact: true },
  {
    value: "/pengelola/les/jadwal/pengajuan",
    label: "Pengajuan Perubahan",
    exact: false,
  },
  {
    value: "/pengelola/les/jadwal/perlu-dijadwalkan",
    label: "Perlu Dijadwalkan",
    exact: false,
  },
] as const

function JadwalSubnav() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const active =
    ITEMS.find((item) =>
      item.exact ? pathname === item.value : pathname.startsWith(item.value)
    )?.value ?? ITEMS[0].value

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

export { JadwalSubnav }
