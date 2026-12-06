import { NextResponse } from "next/server"

// Coarse place for this request, from the edge. Vercel injects the
// request's rough geography as headers — city, country, latitude,
// longitude — with no browser permission and no precise location. When
// the headers are absent (local dev, non-Vercel), everything is null
// and the caller falls back gracefully.
export async function GET(request: Request) {
  const headers = request.headers
  const rawCity = headers.get("x-vercel-ip-city")
  const rawLat = headers.get("x-vercel-ip-latitude")
  const rawLng = headers.get("x-vercel-ip-longitude")
  const lat = rawLat === null ? null : Number.parseFloat(rawLat)
  const lng = rawLng === null ? null : Number.parseFloat(rawLng)

  let city: string | null = null
  try {
    city = rawCity ? decodeURIComponent(rawCity) : null
  } catch {
    city = rawCity
  }

  return NextResponse.json({
    city,
    country: headers.get("x-vercel-ip-country"),
    lat: lat !== null && Number.isFinite(lat) ? lat : null,
    lng: lng !== null && Number.isFinite(lng) ? lng : null,
  })
}
