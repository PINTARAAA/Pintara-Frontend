import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useWatch } from "react-hook-form"

import { submitConsultation } from "@/features/landing/api/konsultasi"
import {
  consultationSchema,
  type ConsultationInput,
} from "@/features/landing/schemas/consultation-schema"
import { getErrorMessage, isApiError } from "@/lib/api"

const EMPTY: ConsultationInput = {
  parentName: "",
  whatsapp: "",
  email: "",
  studentLevel: "",
  subjectIds: [],
  district: "",
  message: "",
}

function useConsultationForm(
  onSent: (sent: { name: string; whatsapp: string }) => void
) {
  const form = useForm<ConsultationInput>({
    resolver: zodResolver(consultationSchema),
    defaultValues: EMPTY,
  })
  const { errors, isSubmitting } = form.formState
  const message = useWatch({ control: form.control, name: "message" })

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await submitConsultation({
        parentName: values.parentName.trim(),
        whatsapp: values.whatsapp.trim(),
        email: values.email.trim() || undefined,
        studentLevel: values.studentLevel || undefined,
        subjectIds:
          values.subjectIds.length > 0 ? values.subjectIds : undefined,
        district: values.district || undefined,
        message: values.message.trim() || undefined,
      })
      onSent({ name: values.parentName.trim(), whatsapp: values.whatsapp })
      form.reset(EMPTY)
    } catch (error) {
      const fieldErrors = isApiError(error) ? error.fieldErrors : {}
      const known = (["parentName", "whatsapp", "email"] as const).filter(
        (key) => fieldErrors[key]
      )
      for (const key of known) form.setError(key, { message: fieldErrors[key] })
      if (known.length === 0)
        form.setError("root", { message: getErrorMessage(error) })
    }
  })

  return { form, errors, isSubmitting, message, onSubmit }
}

export { useConsultationForm }
