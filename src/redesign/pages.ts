import type { RedesignSource } from "./RedesignPage";
import { esc, letters } from "./blog";

/** Fills the slots of the legal template (docs/redesign/prototype/legal.html). */
export type LegalSection = {
  title: string;
  content: string;
  items?: Record<string, string>;
  /** a button that reopens the cookie banner (src/components/CookieBanner.tsx) */
  cookieSettings?: string;
};

const cookieButton = (label: string) =>
  `<p><button type="button" data-cookie-settings="1" style="all:unset;cursor:pointer;display:inline-flex;align-items:center;min-height:48px;padding:0 22px;border-radius:999px;background:#0A0A0A;color:#FFFFFF;font-weight:700;font-size:16px">${esc(label)}</button></p>`;

export function legalPage(
  page: RedesignSource,
  doc: { title: string; lastUpdated: string; sections: Record<string, LegalSection> },
): RedesignSource {
  const entries = Object.entries(doc.sections);
  const toc = entries
    .map(([id, s], i) => `<a data-on="${i === 0}" data-toc="${id}" href="#${id}">${esc(s.title)}</a>`)
    .join("");
  const body = entries
    .map(
      ([id, s]) =>
        `<h2 data-sec="${id}" id="${id}">${esc(s.title)}</h2><p>${esc(s.content)}</p>` +
        (s.items ? `<ul>${Object.values(s.items).map((v) => `<li>${esc(v)}</li>`).join("")}</ul>` : "") +
        (s.cookieSettings ? cookieButton(s.cookieSettings) : ""),
    )
    .join("\n");
  const html = page.html
    .replace("<!--@META-->", `<div class="post-meta" data-hp="1" style="margin-top: 34px">${esc(doc.lastUpdated)}</div>`)
    .replace("<!--@TITLE-->", letters(doc.title))
    .replace("<!--@TOC-->", toc)
    .replace("<!--@BODY-->", body);
  return { ...page, html };
}
