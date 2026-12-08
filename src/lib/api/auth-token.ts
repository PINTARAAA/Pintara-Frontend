const STORAGE_KEY = "pintara-token"

export function getAccessToken(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

export function setAccessToken(token: string) {
  try {
    localStorage.setItem(STORAGE_KEY, token)
  } catch {
  }
}

export function clearAccessToken() {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
  }
}
