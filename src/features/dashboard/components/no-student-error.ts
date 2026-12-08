import { isApiError } from "@/lib/api"

export const isNoStudentError = (
  error: unknown,
  requestedStudentId: string | undefined
) =>
  !requestedStudentId && isApiError(error) && error.code === "not_found"
