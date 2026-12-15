import { z } from "zod"

export const studentLocationSchema = z.object({
  address: z.string().trim().min(1, "Alamat les wajib diisi."),
  lat: z.number().min(-90).max(90).optional(),
  lng: z.number().min(-180).max(180).optional(),
})

export type StudentLocationInput = z.infer<typeof studentLocationSchema>
