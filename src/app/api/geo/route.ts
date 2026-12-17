import { NextRequest, NextResponse } from "next/server";
import { CONSENT_REGIONS } from "@/lib/consent";

// Tells the cookie banner whether this visitor needs to be asked (EU/EEA, UK, Switzerland).
// Cloudflare adds CF-IPCountry to every request; nothing about the visitor is stored.
export const dynamic = "force-dynamic";

export function GET(request: NextRequest) {
  const country = (
    request.headers.get("cf-ipcountry") ||
    request.headers.get("x-vercel-ip-country") ||
    ""
  ).toUpperCase();
  return NextResponse.json(
    { ask: CONSENT_REGIONS.includes(country) },
    // per visitor, so neither Cloudflare nor the browser may cache it
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
