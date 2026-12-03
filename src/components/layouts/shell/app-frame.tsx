import * as React from "react"

import { cn } from "@/lib/styles"

/*
 * AppFrame · bingkai terluar semua layar.
 *
 * Selalu selebar layar. Mobile (< lg, Figma 375 × 812) memakai tata letak
 *   mobile; di 481–767px (ponsel landscape, jendela sempit) tata letak itu
 *   ikut melebar alih-alih dikunci ke kolom 480px dengan ruang kosong di
 *   kiri-kanan. Layar yang isinya perlu dibatasi (form masuk, hasil)
 *   memakai max-w-120 sendiri.
 * Tablet & desktop (≥ lg, 768px): navigasi pindah ke Sidebar (lihat AppShell).
 */
function AppFrame({ className, children, ...props }: React.ComponentProps<"div">) {
  return (
    <div className="min-h-dvh bg-grayscale-surface-disabled">
      <div
        data-slot="app-frame"
        className={cn(
          "relative flex min-h-dvh w-full flex-col bg-grayscale-surface-subtitle",
          className
        )}
        {...props}
      >
        {children}
      </div>
    </div>
  )
}

export { AppFrame }
