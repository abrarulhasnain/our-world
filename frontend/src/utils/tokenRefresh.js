const SUPABASE_URL = "https://aktgfkuazuvmjkmxojbu.supabase.co"
const SUPABASE_KEY = "sb_publishable_86MSDts-a4D9jwVhrcvpIg_1t-ZUbNf"

export async function refreshToken() {
  const refresh_token = localStorage.getItem("sb_refresh_token")
  if (!refresh_token) return false

  try {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "apikey": SUPABASE_KEY
      },
      body: JSON.stringify({ refresh_token })
    })
    const data = await res.json()
    if (data.access_token) {
      localStorage.setItem("sb_access_token", data.access_token)
      localStorage.setItem("sb_refresh_token", data.refresh_token)
      return true
    }
    return false
  } catch {
    return false
  }
}

export function startTokenRefreshInterval() {
  // Refresh every 45 minutes (token expires in 60 min)
  const interval = setInterval(async () => {
    await refreshToken()
  }, 45 * 60 * 1000)
  return interval
}