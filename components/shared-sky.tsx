"use client"

import { useEffect, useState } from "react"
import type { OtherStayer } from "@/lib/presence"
import { placeToPoint } from "@/lib/presence"
import { fetchBurningGifts, type BurningGift } from "@/lib/gifts"

// ── The shared sky ─────────────────────────────────────────────────
// On the landing page, above the cream: one faint star for each person
// staying right now, and one warmer star for each gift still burning.
// Nothing here is decoration — a star is only drawn when a real stay
// or a real gift is behind it. When nobody is staying, the sky is
// empty, and that is honest too.

// ── Where the sky is ─────────────────────────────────────────────
// Leo, 7 Dec 2026 (option A): the stars live in the top ~40% of the
// page — the sky section. Scattered to the bottom of a portrait
// screen, they read as stray specks under the wordmark. Latitude still
// decides up/down inside the band (southern places sit lower), so a
// gifted star keeps its rough meaning, just compressed.
const SKY_Y_TOP = 8
const SKY_Y_BOTTOM = 40

// placeToPoint returns y in [12, 88]; compress it into the sky band.
function intoSky(p: { x: number; y: number }): { x: number; y: number } {
  const t = Math.min(1, Math.max(0, (p.y - 12) / (88 - 12)))
  return { x: p.x, y: SKY_Y_TOP + t * (SKY_Y_BOTTOM - SKY_Y_TOP) }
}

function stayerPoint(key: string): { x: number; y: number } {
  let h = 0
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0
  const rx = (((Math.sin(h * 12.9898) * 43758.5453) % 1) + 1) % 1
  const ry = (((Math.sin(h * 4.1414 + 1.7) * 24634.633) % 1) + 1) % 1
  return { x: 6 + rx * 88, y: SKY_Y_TOP + ry * (SKY_Y_BOTTOM - SKY_Y_TOP) }
}

export function SharedSky({ others }: { others: OtherStayer[] }) {
  const [gifts, setGifts] = useState<BurningGift[]>([])
  // Re-render on a slow tick so a gift fades out on its own clock,
  // not only when the next poll lands.
  const [, setTick] = useState(0)

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      const next = await fetchBurningGifts()
      if (!cancelled) setGifts(next)
    }
    void load()
    const poll = setInterval(load, 30000)
    const tick = setInterval(() => setTick((v) => v + 1), 15000)
    return () => {
      cancelled = true
      clearInterval(poll)
      clearInterval(tick)
    }
  }, [])

  const now = Date.now()
  const liveGifts = gifts.filter((g) => g.expiresAt > now)

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
      <style>{`
        @keyframes saSkyBreathe { 0%,100%{ opacity:.35; } 50%{ opacity:.8; } }
        @media (prefers-reduced-motion: reduce){ .sa-sky-star{ animation:none !important; } }
      `}</style>
      {others.map((stayer) => {
        const p = stayerPoint(stayer.key)
        return (
          <span
            key={stayer.key}
            className="sa-sky-star"
            style={{
              position: "absolute",
              left: `${p.x}%`,
              top: `${p.y}%`,
              width: 4,
              height: 4,
              borderRadius: "50%",
              background: "#D9A06E",
              opacity: 0.45,
              transform: "translate(-50%,-50%)",
              animation: "saSkyBreathe 5s ease-in-out infinite",
            }}
          />
        )
      })}
      {liveGifts.map((gift) => {
        const p = intoSky(
          placeToPoint(
            { city: gift.city, country: null, lat: gift.lat, lng: gift.lng },
            gift.id
          )
        )
        // A gift dims through its last minute, then it is gone.
        const remainingMs = gift.expiresAt - now
        const fade = Math.min(1, Math.max(0, remainingMs / 60000))
        return (
          <span
            key={gift.id}
            style={{
              position: "absolute",
              left: `${p.x}%`,
              top: `${p.y}%`,
              transform: "translate(-50%,-50%)",
              opacity: fade,
              transition: "opacity 15000ms linear",
            }}
          >
            <span
              aria-hidden
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                transform: "translate(-50%,-50%)",
                width: 22,
                height: 22,
                borderRadius: "50%",
                background:
                  "radial-gradient(circle, rgba(232,168,124,0.5) 0%, rgba(232,168,124,0) 70%)",
              }}
            />
            <span
              className="sa-sky-star"
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                transform: "translate(-50%,-50%)",
                width: 6,
                height: 6,
                borderRadius: "50%",
                background: "#E8A87C",
                boxShadow: "0 0 8px rgba(232,168,124,0.8)",
                animation: "saSkyBreathe 3.4s ease-in-out infinite",
              }}
            />
          </span>
        )
      })}
    </div>
  )
}
