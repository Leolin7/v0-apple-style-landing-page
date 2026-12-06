// ── Gifted stars: they burn, then they fade ─────────────────────────
// A gift is one extra star in the shared sky. It lives in Vercel KV
// with a TTL of exactly the gifted minutes — when the time is up the
// key expires and the star is gone, by itself. Nothing here is stored
// in Supabase and nothing is tied to an account: a gift carries only a
// rough position, a city name, and how long it burns.

export interface BurningGift {
  id: string
  lat: number | null
  lng: number | null
  city: string | null
  minutes: number
  createdAt: number // ms epoch
  expiresAt: number // ms epoch
}

export async function fetchBurningGifts(): Promise<BurningGift[]> {
  try {
    const res = await fetch("/api/gifts")
    if (!res.ok) return []
    const data: unknown = await res.json()
    if (typeof data !== "object" || data === null) return []
    const gifts = (data as Record<string, unknown>).gifts
    if (!Array.isArray(gifts)) return []
    const now = Date.now()
    return gifts
      .filter((g): g is BurningGift => {
        if (typeof g !== "object" || g === null) return false
        const v = g as Record<string, unknown>
        return (
          typeof v.id === "string" &&
          (v.lat === null || typeof v.lat === "number") &&
          (v.lng === null || typeof v.lng === "number") &&
          (v.city === null || typeof v.city === "string") &&
          typeof v.minutes === "number" &&
          typeof v.createdAt === "number" &&
          typeof v.expiresAt === "number"
        )
      })
      .filter((g) => g.expiresAt > now)
  } catch {
    return []
  }
}

export async function sendGift(args: {
  lat: number | null
  lng: number | null
  city: string | null
  minutes: number
}): Promise<boolean> {
  try {
    const res = await fetch("/api/gifts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(args),
    })
    return res.ok
  } catch {
    return false
  }
}
