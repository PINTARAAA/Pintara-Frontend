import { z } from "zod"

export const subjectSchema = z.object({
  name: z.string().trim().min(1, "Nama mata pelajaran wajib diisi."),
  levels: z
    .array(z.enum(["SD", "SMP", "SMA"]))
    .min(1, "Pilih minimal satu jenjang."),
  isActive: z.boolean(),
})

export type SubjectFormInput = z.infer<typeof subjectSchema>

export const EMPTY_SUBJECT: SubjectFormInput = {
  name: "",
  levels: [],
  isActive: true,
}
