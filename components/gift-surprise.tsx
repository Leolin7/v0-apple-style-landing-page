"use client"

import { useState } from "react"
import { useLanguage } from "@/lib/language-context"
import { formatGiftSentence, formatGiftQuestion, formatGiftLit } from "@/lib/translations"
import type { Overlap } from "@/lib/presence"
import { placeToPoint } from "@/lib/presence"

interface GiftSurpriseProps {
  overlap: Overlap
  giftMinutes: number
  onGift: () => Promise<boolean>
  onDone: () => void
}

// ── The surprise at the end of a stay ─────────────────────────────
// Shown only when someone else was really staying at the same moment.
// A very blurry background — no map to read — with one star lit at
// the rough position of the other person, and one sentence that names
// the place exactly once, then never again. The only decision is
// whether to gift your minutes; the recipient is already decided
// (the longest overlap), so there is nothing to choose between.
// The background stays in the same light language as the stay
// itself, so the surprise arrives gently instead of cutting to dark.
export function GiftSurprise({ overlap, giftMinutes, onGift, onDone }: GiftSurpriseProps) {
  const { language, t } = useLanguage()
  const [sending, setSending] = useState(false)
  const [gifted, setGifted] = useState(false)
  const [failed, setFailed] = useState(false)

  const place = overlap.stayer.place
  const starPoint = placeToPoint(place, overlap.stayer.key)
  const sentence = formatGiftSentence(place, overlap.sharedSeconds, language)

  const handleGift = async () => {
    if (sending || gifted) return
    setSending(true)
    setFailed(false)
    const ok = await onGift()
    setSending(false)
    if (ok) setGifted(true)
    else setFailed(true)
  }

  return (
    <div className="fixed inset-0 z-[60] flex flex-col items-center justify-center overflow-hidden px-6">
      {/* Very blurry background: the world as light only — no shapes,
          no map, nothing to read. Same light language as the stay. */}
      <div
        aria-hidden
        style={{
          position: "absolute",
          inset: "-40px",
          background:
            "radial-gradient(120% 90% at 20% 15%, rgba(232,168,124,0.30) 0%, rgba(232,168,124,0) 55%)," +
            "radial-gradient(100% 80% at 85% 70%, rgba(140,150,170,0.18) 0%, rgba(140,150,170,0) 60%)," +
            "radial-gradient(90% 70% at 60% 30%, rgba(240,214,180,0.30) 0%, rgba(240,214,180,0) 65%)," +
            "linear-gradient(to bottom, #F7F5F2, #EFE6D8)",
          filter: "blur(24px)",
        }}
      />

      {/* The star, at the other person's rough position. It brightens
          when the minutes are given. */}
      <span
        aria-hidden
        style={{
          position: "absolute",
          left: `${starPoint.x}%`,
          top: `${starPoint.y}%`,
          transform: "translate(-50%,-50%)",
          animation: "saSpaceIn 1600ms ease",
        }}
      >
        <span
          aria-hidden
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            transform: "translate(-50%,-50%)",
            width: gifted ? 72 : 44,
            height: gifted ? 72 : 44,
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(255,214,170,0.55) 0%, rgba(255,214,170,0) 70%)",
            transition: "width 1200ms ease, height 1200ms ease",
          }}
        />
        <span
          aria-hidden
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            transform: "translate(-50%,-50%)",
            width: gifted ? 10 : 7,
            height: gifted ? 10 : 7,
            borderRadius: "50%",
            background: "#FFD6AA",
            boxShadow: gifted
              ? "0 0 18px rgba(255,214,170,0.95)"
              : "0 0 10px rgba(255,214,170,0.7)",
            transition: "all 1200ms ease",
          }}
        />
      </span>

      {/* The one sentence. The place is named here — and nowhere else. */}
      <p
        className={`relative z-10 max-w-md text-center font-light leading-relaxed ${language === "zh" ? "editorial-zh" : "editorial"}`}
        style={{
          fontSize: "clamp(20px, 3vw, 26px)",
          color: "rgba(26,26,26,0.88)",
          animation: "saSpaceIn 1400ms ease",
        }}
      >
        {sentence}
      </p>

      {!gifted ? (
        <div
          className="relative z-10 mt-12 flex flex-col items-center"
          style={{ animation: "saSpaceIn 1600ms ease 300ms both" }}
        >
          <p
            className={`text-center font-light leading-relaxed ${language === "zh" ? "editorial-zh" : "editorial"}`}
            style={{ fontSize: "clamp(14px, 1.9vw, 16px)", color: "rgba(26,26,26,0.68)" }}
          >
            {formatGiftQuestion(giftMinutes, language)}
          </p>
          <button
            onClick={handleGift}
            disabled={sending}
            className="mt-7 rounded-full border px-6 py-2.5 text-sm font-light transition-all disabled:opacity-50"
            style={{ borderColor: "rgba(26,26,26,0.35)", color: "rgba(26,26,26,0.88)" }}
          >
            {sending ? "…" : t.giftAction}
          </button>
          <button
            onClick={onDone}
            className="mt-5 font-light transition-colors"
            style={{ fontSize: "13px", color: "rgba(26,26,26,0.5)" }}
          >
            {t.giftDecline}
          </button>
          {failed && (
            <p className="mt-5 text-[13px] font-light" style={{ color: "rgba(26,26,26,0.6)" }}>
              {t.giftFailed}
            </p>
          )}
        </div>
      ) : (
        <div
          className="relative z-10 mt-12 flex flex-col items-center"
          style={{ animation: "saSpaceIn 1200ms ease both" }}
        >
          <p
            className={`text-center font-light leading-relaxed ${language === "zh" ? "editorial-zh" : "editorial"}`}
            style={{ fontSize: "clamp(14px, 1.9vw, 16px)", color: "rgba(26,26,26,0.75)" }}
          >
            {formatGiftLit(giftMinutes, language)}
          </p>
          <button
            onClick={onDone}
            className="mt-7 font-light transition-colors"
            style={{ fontSize: "13px", color: "rgba(26,26,26,0.55)" }}
          >
            {t.backOutside}
          </button>
        </div>
      )}

      <style>{`@keyframes saSpaceIn { 0%{ opacity:0; } 100%{ opacity:1; } }`}</style>
    </div>
  )
}
