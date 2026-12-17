"use client";

import { GoogleTagManager as NextGTM } from "@next/third-parties/google";
import { usePathname } from "next/navigation";

// The container ID is public (it's in every page's HTML), so a default here is fine.
// Set NEXT_PUBLIC_GTM_ID to use another container, or to "off" to load none.
const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID || "GTM-MHPGWCSP";

/**
 * Google Tag Manager for the public site.
 * - Only in production builds, so local development doesn't send visits to Analytics.
 * - Not on /admin or /preview: those are our own tools, not visitors.
 * - The redesign pages link with plain <a>, so each page is a full load and GTM sees it.
 *   For any client-side navigation, use GTM's "History Change" trigger (GA4's enhanced
 *   measurement counts those page views by default).
 */
export function GoogleTagManager() {
  const pathname = usePathname() ?? "";
  if (process.env.NODE_ENV !== "production" || GTM_ID === "off") return null;
  if (/^\/[a-z]{2}\/(admin|preview)(\/|$)/.test(pathname)) return null;
  return <NextGTM gtmId={GTM_ID} />;
}

/** The no-JavaScript fallback GTM asks for right after the opening <body> tag. */
export function GoogleTagManagerNoScript() {
  const pathname = usePathname() ?? "";
  if (process.env.NODE_ENV !== "production" || GTM_ID === "off") return null;
  if (/^\/[a-z]{2}\/(admin|preview)(\/|$)/.test(pathname)) return null;
  return (
    <noscript>
      <iframe
        src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
        height="0"
        width="0"
        style={{ display: "none", visibility: "hidden" }}
        title="Google Tag Manager"
      />
    </noscript>
  );
}
