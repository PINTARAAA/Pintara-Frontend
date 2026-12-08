import type * as React from "react"
import { Toaster as Sonner, type ToasterProps } from "sonner"

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="light"
      position="bottom-right"
      className="toaster group"
      style={{ "--width": "480px" } as React.CSSProperties}
      toastOptions={{ unstyled: true, classNames: { toast: "w-full" } }}
      {...props}
    />
  )
}

export { Toaster }
