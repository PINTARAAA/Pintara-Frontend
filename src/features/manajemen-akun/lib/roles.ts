import { ROLE_LABEL } from "@/features/manajemen-akun/api"
import type { AccountRole } from "@/types/manajemen-akun"

export const ACCOUNT_ROLES = Object.keys(ROLE_LABEL) as AccountRole[]
