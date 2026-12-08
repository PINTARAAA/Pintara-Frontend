import { useMatches } from "react-router"

import {
  DetailScreen,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  toast,
} from "@/components"

export default function PlaceholderDetailRoute() {
  const title =
    (useMatches().at(-1)?.handle as { title?: string } | undefined)?.title ??
    "Detail"

  return (
    <DetailScreen
      title={title}
      footer={
        <Button
          variant="secondary"
          onClick={() => toast.info("Ini hanya contoh aksi")}
        >
          Contoh Aksi
        </Button>
      }
    >
      <Card size="compact">
        <CardHeader>
          <CardTitle>Layar detail</CardTitle>
        </CardHeader>
        <CardContent>
          Layar turunan memakai top app bar dengan tombol kembali dan tampil
          tanpa bottom navigation.
        </CardContent>
      </Card>
    </DetailScreen>
  )
}
