"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { CONSENT_KEY, CONSENT_OPEN_EVENT } from "@/lib/consent";

type Choice = "granted" | "denied";

function applyChoice(choice: Choice) {
  try {
    localStorage.setItem(CONSENT_KEY, choice);
  } catch {}
  const w = window as unknown as { dataLayer?: unknown[] };
  w.dataLayer = w.dataLayer || [];
  // gtag() must push the arguments object (not an array): that's what GTM's consent API reads
  (function gtag(...args: unknown[]) {
    void args;
    // eslint-disable-next-line prefer-rest-params
    w.dataLayer!.push(arguments);
  })("consent", "update", {
    ad_storage: choice,
    ad_user_data: choice,
    ad_personalization: choice,
    analytics_storage: choice,
  });
  w.dataLayer.push({ event: "consent_update", consent: choice });
}

/**
 * Asks visitors in the EU/EEA, UK and Switzerland before analytics cookies are set.
 * Anyone can reopen it from the privacy policy ("Change cookie settings").
 * Add ?cookie-banner=1 to a URL to see it from anywhere.
 */
export function CookieBanner() {
  const pathname = usePathname() ?? "";
  const [open, setOpen] = useState(false);
  const locale = pathname.split("/")[1] === "id" ? "id" : "en";
  const hidden = /^\/[a-z]{2}\/(admin|preview)(\/|$)/.test(pathname);

  useEffect(() => {
    if (hidden) return;
    const reopen = () => setOpen(true);
    const onClick = (e: MouseEvent) => {
      if ((e.target as Element | null)?.closest?.("[data-cookie-settings]")) setOpen(true);
    };
    window.addEventListener(CONSENT_OPEN_EVENT, reopen);
    document.addEventListener("click", onClick);

    if (new URLSearchParams(location.search).has("cookie-banner")) {
      queueMicrotask(reopen);
    } else {
      let saved: string | null = null;
      try {
        saved = localStorage.getItem(CONSENT_KEY);
      } catch {}
      if (!saved) {
        fetch("/api/geo", { cache: "no-store" })
          .then((r) => (r.ok ? r.json() : { ask: false }))
          .then((d: { ask?: boolean }) => d.ask && setOpen(true))
          .catch(() => {});
      }
    }
    return () => {
      window.removeEventListener(CONSENT_OPEN_EVENT, reopen);
      document.removeEventListener("click", onClick);
    };
  }, [hidden]);

  const choose = useCallback((choice: Choice) => {
    applyChoice(choice);
    setOpen(false);
  }, []);

  if (hidden || !open) return null;

  const btn =
    "min-h-[44px] px-5 rounded-full font-bold text-[14px] cursor-pointer transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

  return (
    <div
      role="region"
      aria-label="Cookie consent"
      className="fixed z-[200] left-3 right-3 bottom-3 sm:left-auto sm:right-5 sm:bottom-5 sm:max-w-[440px] rounded-[22px] bg-[#0A0A0A] text-white p-5 shadow-[0_20px_50px_-12px_rgba(0,0,0,.45)]"
      style={{ fontFamily: "var(--font-jakarta), system-ui, sans-serif" }}
    >
      <p className="m-0 text-[11px] uppercase tracking-[.08em] text-[#BFD2FF]" style={{ fontFamily: "var(--font-geist-mono), monospace" }}>
        Cookies
      </p>
      <p className="mt-2 mb-0 text-[15px] leading-[1.5]">
        We&apos;d like to use Google Analytics cookies to see which pages people visit. Nothing is
        set unless you accept.{" "}
        {/* inline colour: the redesign pages' own CSS sets a link colour that beats Tailwind's */}
        <a
          href={`/${locale}/privacy#cookies`}
          className="font-semibold underline underline-offset-2"
          style={{ color: "#BFD2FF" }}
        >
          Privacy policy
        </a>
      </p>
      <div className="mt-4 flex gap-2 flex-wrap">
        <button type="button" onClick={() => choose("granted")} className={`${btn} bg-[#0061FF] text-white hover:bg-[#1A72FF]`}>
          Accept
        </button>
        <button type="button" onClick={() => choose("denied")} className={`${btn} bg-transparent text-white border-2 border-white/70 hover:border-white`}>
          Decline
        </button>
      </div>
    </div>
  );
}
