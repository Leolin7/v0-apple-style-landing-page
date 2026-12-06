import { kv } from "@vercel/kv"
import { NextResponse } from "next/server"

// One gifted star = one KV key, expiring after exactly the gifted
// minutes. The star burns while the key lives and fades by itself
// when it expires — no cleanup job, no database table.
const PREFIX = "stayalone:gift:"
const MAX_LIVE_GIFTS = 50
const MAX_MINUTES = 30

interface StoredGift {
  id: string
  lat: number | null
  lng: number | null
  city: string | null
  minutes: number
  createdAt: number
}

function isStoredGift(value: unknown): value is StoredGift {
  if (typeof value !== "object" || value === null) return false
  const v = value as Record<string, unknown>
  return (
    typeof v.id === "string" &&
    (v.lat === null || typeof v.lat === "number") &&
    (v.lng === null || typeof v.lng === "number") &&
    (v.city === null || typeof v.city === "string") &&
    typeof v.minutes === "number" &&
    typeof v.createdAt === "number"
  )
}

export async function GET() {
  try {
    const keys = await kv.keys(`${PREFIX}*`)
    if (keys.length === 0) return NextResponse.json({ gifts: [] })
    const values = await kv.mget<unknown[]>(...keys)
    const now = Date.now()
    const gifts = (values as unknown[])
      .filter(isStoredGift)
      .map((g) => ({ ...g, expiresAt: g.createdAt + g.minutes * 60 * 1000 }))
      .filter((g) => g.expiresAt > now)
    return NextResponse.json({ gifts })
  } catch (error) {
    console.error("[gifts] GET failed:", error)
    return NextResponse.json({ gifts: [] })
  }
}

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json()
    if (typeof body !== "object" || body === null) {
      return NextResponse.json({ error: "Invalid body" }, { status: 400 })
    }
    const b = body as Record<string, unknown>
    const lat = b.lat
    const lng = b.lng
    const city = b.city
    const minutes = b.minutes
    const latOk = lat === null || (typeof lat === "number" && lat >= -90 && lat <= 90)
    const lngOk = lng === null || (typeof lng === "number" && lng >= -180 && lng <= 180)
    const cityOk = city === null || (typeof city === "string" && city.length <= 80)
    const minutesOk =
      typeof minutes === "number" &&
      Number.isInteger(minutes) &&
      minutes >= 1 &&
      minutes <= MAX_MINUTES
    if (!latOk || !lngOk || !cityOk || !minutesOk) {
      return NextResponse.json({ error: "Invalid gift" }, { status: 400 })
    }

    const keys = await kv.keys(`${PREFIX}*`)
    if (keys.length >= MAX_LIVE_GIFTS) {
      return NextResponse.json({ error: "The sky is full right now" }, { status: 429 })
    }

    const gift: StoredGift = {
      id: crypto.randomUUID(),
      lat: lat as number | null,
      lng: lng as number | null,
      city: (city as string | null) ?? null,
      minutes: minutes as number,
      createdAt: Date.now(),
    }
    await kv.set(`${PREFIX}${gift.id}`, gift, { ex: gift.minutes * 60 })
    return NextResponse.json({
      gift: { ...gift, expiresAt: gift.createdAt + gift.minutes * 60 * 1000 },
    })
  } catch (error) {
    console.error("[gifts] POST failed:", error)
    return NextResponse.json({ error: "Could not light the star" }, { status: 500 })
  }
}
