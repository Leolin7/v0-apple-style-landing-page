// ── Live presence: who is staying right now ─────────────────────────
// Anonymous by design. A stay is announced on a Supabase Realtime
// presence channel the moment the timer starts, and withdrawn when it
// ends. No account, no name, no identity survives the stay: the only
// thing another stayer ever sees is an ephemeral id, a start time, and
// a coarse place (city / country / rough coordinates) — the minimum the
// gift-a-star surprise needs to be real.
//
// The surprise is never faked: an overlap is computed from the actual
// presence windows, and only a shared moment of at least
// MIN_OVERLAP_SECONDS counts. If Realtime is unreachable, presence
// simply reports unavailable and the stay ends the ordinary way —
// nothing is simulated.

import { useCallback, useEffect, useRef, useState } from "react"
import { supabase } from "@/lib/supabase"

export interface CoarsePlace {
  city: string | null
  country: string | null
  lat: number | null
  lng: number | null
}

export interface OtherStayer {
  key: string
  startedAt: number // ms epoch, when their stay began
  place: CoarsePlace
}

export interface Overlap {
  stayer: OtherStayer
  sharedSeconds: number
}

// A shared moment counts when at least this many seconds overlapped.
// Below it, two stays barely crossed — not a moment worth interrupting
// the quiet for.
export const MIN_OVERLAP_SECONDS = 60

const CHANNEL_NAME = "staying-now"

interface PresencePayload {
  id: string
  startedAt: number
  city: string | null
  country: string | null
  lat: number | null
  lng: number | null
}

function isPayload(value: unknown): value is PresencePayload {
  if (typeof value !== "object" || value === null) return false
  const v = value as Record<string, unknown>
  return (
    typeof v.id === "string" &&
    typeof v.startedAt === "number" &&
    (v.city === null || typeof v.city === "string") &&
    (v.country === null || typeof v.country === "string") &&
    (v.lat === null || typeof v.lat === "number") &&
    (v.lng === null || typeof v.lng === "number")
  )
}

// Coarse place for this device, from the edge: Vercel's geo headers
// carry the city / country / rough coordinates of the request. No
// browser geolocation is ever asked for. When the headers are absent
// (local dev, non-Vercel), everything comes back null and the surprise
// falls back to "somewhere else in the world".
export async function fetchPlace(): Promise<CoarsePlace> {
  const empty: CoarsePlace = { city: null, country: null, lat: null, lng: null }
  try {
    const res = await fetch("/api/where")
    if (!res.ok) return empty
    const data: unknown = await res.json()
    if (typeof data !== "object" || data === null) return empty
    const d = data as Record<string, unknown>
    return {
      city: typeof d.city === "string" ? d.city : null,
      country: typeof d.country === "string" ? d.country : null,
      lat: typeof d.lat === "number" && Number.isFinite(d.lat) ? d.lat : null,
      lng: typeof d.lng === "number" && Number.isFinite(d.lng) ? d.lng : null,
    }
  } catch {
    return empty
  }
}

interface TrackedStayer extends OtherStayer {
  leftAt: number | null
}

export function useStayPresence() {
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null)
  // One presence key per page load, so two tabs never collapse under the
  // same (default empty) key and hide each other's metas from the sync
  // handler. The per-stay ephemeral id in the track payload is unchanged.
  const presenceKeyRef = useRef<string | null>(null)
  if (presenceKeyRef.current === null) {
    try {
      presenceKeyRef.current = crypto.randomUUID()
    } catch {
      presenceKeyRef.current = `tab-${Date.now()}-${Math.random().toString(36).slice(2)}`
    }
  }
  // Every id this client has ever announced with, kept forever: my own
  // past stays must never be mistaken for someone else, even in the
  // sync that follows an untrack.
  const selfIdsRef = useRef<Set<string>>(new Set())
  const trackedRef = useRef<Map<string, TrackedStayer>>(new Map())
  const [others, setOthers] = useState<OtherStayer[]>([])
  const [available, setAvailable] = useState(false)

  // Re-read the channel's presence state into the map. Stayers who
  // disappeared since the last sync are marked with the time they left,
  // so an overlap can still be measured for them after they're gone.
  const syncFromState = useCallback(() => {
    const channel = channelRef.current
    if (!channel) return
    const state = channel.presenceState() as Record<string, unknown[]>
    const now = Date.now()
    const next = new Map(trackedRef.current)
    const seen = new Set<string>()
    for (const presences of Object.values(state)) {
      for (const raw of presences) {
        if (!isPayload(raw) || selfIdsRef.current.has(raw.id)) continue
        seen.add(raw.id)
        next.set(raw.id, {
          key: raw.id,
          startedAt: raw.startedAt,
          place: { city: raw.city, country: raw.country, lat: raw.lat, lng: raw.lng },
          leftAt: null,
        })
      }
    }
    for (const [key, stayer] of next) {
      if (!seen.has(key) && stayer.leftAt === null) {
        next.set(key, { ...stayer, leftAt: now })
      }
    }
    trackedRef.current = next
    setOthers(
      [...next.values()]
        .filter((s) => s.leftAt === null)
        .map(({ key, startedAt, place }) => ({ key, startedAt, place }))
    )
  }, [])

  useEffect(() => {
    const channel = supabase.channel(CHANNEL_NAME, {
      config: { presence: { key: presenceKeyRef.current } },
    })
    channelRef.current = channel
    channel
      .on("presence", { event: "sync" }, () => syncFromState())
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          setAvailable(true)
          syncFromState()
        } else if (status === "CLOSED" || status === "TIMED_OUT" || status === "CHANNEL_ERROR") {
          console.warn("[stayalone] presence channel status:", status)
          setAvailable(false)
        }
      })
    return () => {
      void supabase.removeChannel(channel)
      channelRef.current = null
    }
  }, [syncFromState])

  // Announce this stay. The id is ephemeral — one per stay, passed in
  // by the caller so a re-track (when the place lookup lands) keeps
  // the same identity. The payload carries nothing that identifies
  // the person.
  const track = useCallback(async (place: CoarsePlace, startedAt: number, id: string) => {
    const channel = channelRef.current
    if (!channel) return
    selfIdsRef.current.add(id)
    await channel.track({
      id,
      startedAt,
      city: place.city,
      country: place.country,
      lat: place.lat,
      lng: place.lng,
    })
  }, [])

  const untrack = useCallback(async () => {
    const channel = channelRef.current
    if (!channel) return
    await channel.untrack()
  }, [])

  // Longest real overlap with this stay, or null. The window is
  // measured from actual presence: a stayer who left mid-stay counts
  // only until they left; a stayer who arrived late counts only from
  // their start.
  const getLongestOverlap = useCallback((myStart: number, myEnd: number): Overlap | null => {
    let best: Overlap | null = null
    for (const stayer of trackedRef.current.values()) {
      const overlapEnd = stayer.leftAt ?? myEnd
      const start = Math.max(myStart, stayer.startedAt)
      const end = Math.min(myEnd, overlapEnd)
      const sharedSeconds = Math.floor((end - start) / 1000)
      if (sharedSeconds >= MIN_OVERLAP_SECONDS && (!best || sharedSeconds > best.sharedSeconds)) {
        best = {
          stayer: { key: stayer.key, startedAt: stayer.startedAt, place: stayer.place },
          sharedSeconds,
        }
      }
    }
    return best
  }, [])

  return { others, available, track, untrack, getLongestOverlap }
}

// ── Where a star belongs ─────────────────────────────────────────────
// A gifted star's position is the recipient's rough position on whatever
// surface shows it: longitude across, latitude down (equirectangular —
// the world laid flat). Clamped away from the edges so a star never hides
// under a margin. With no coordinates, the position falls back to a
// stable pseudo-random point from the stayer's key — still one place,
// just not a mapped one.
export function placeToPoint(
  place: CoarsePlace,
  fallbackKey: string
): { x: number; y: number } {
  if (place.lat !== null && place.lng !== null) {
    const x = ((place.lng + 180) / 360) * 100
    const y = ((90 - place.lat) / 180) * 100
    return {
      x: Math.min(92, Math.max(8, x)),
      y: Math.min(88, Math.max(12, y)),
    }
  }
  let h = 0
  for (let i = 0; i < fallbackKey.length; i++) h = (h * 31 + fallbackKey.charCodeAt(i)) >>> 0
  const rx = (((Math.sin(h * 12.9898) * 43758.5453) % 1) + 1) % 1
  const ry = (((Math.sin(h * 4.1414 + 1.7) * 24634.633) % 1) + 1) % 1
  return { x: 10 + rx * 80, y: 14 + ry * 72 }
}
