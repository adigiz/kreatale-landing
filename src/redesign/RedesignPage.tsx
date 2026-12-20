import Script from "next/script";

export type RedesignSource = {
  title: string;
  css: string;
  html: string;
  script: string;
  libs: string[];
  /** blog only: sample cover illustrations used when a post has no image */
  covers?: { bg: string; html: string }[];
  featuredCover?: string;
};

const LIB_GLOBALS: Record<string, string> = {
  "gsap.min.js": "gsap",
  "ScrollTrigger.min.js": "ScrollTrigger",
  "Draggable.min.js": "Draggable",
  "lenis.min.js": "Lenis",
};

/**
 * The prototype loads its fonts from Google Fonts. Here the root layout already self-hosts the
 * same two families with next/font (preloaded, no render-blocking request to Google), so the
 * family names are pointed at those instead.
 */
const localFonts = (s: string) =>
  s
    .replaceAll('"Plus Jakarta Sans"', "var(--font-jakarta)")
    .replaceAll('"Geist Mono"', "var(--font-geist-mono)")
    // SVG text names the font in an attribute, which can't hold var()
    .replaceAll(
      'font-family="Plus Jakarta Sans, sans-serif"',
      'style="font-family: var(--font-jakarta), sans-serif"',
    );

/**
 * Images after the page's first section load only when scrolled near (the hero's stay eager,
 * so a hero image can still be the first thing painted).
 */
const lazyBelowHero = (html: string) => {
  const cut = html.indexOf("</section>");
  if (cut < 0) return html;
  return (
    html.slice(0, cut) +
    html
      .slice(cut)
      .replace(
        /<img (?![^>]*\bloading=)/g,
        '<img loading="lazy" decoding="async" ',
      )
  );
};

/**
 * The prototype's photos are full-size files. Point them at Next's image optimizer instead
 * (resized, AVIF/WebP, cached for a year by images.minimumCacheTTL), with a srcset so phones
 * fetch a small copy. `sizes` is how wide each kind of image shows, measured on the live pages.
 */
// each must be in next.config's images.deviceSizes or imageSizes
const OPT_WIDTHS = [128, 256, 384, 640, 828, 1080, 1200, 1920];
const RASTER = /^\/redesign\/img\/[^"?#]+\.(?:webp|png|jpe?g)$/;
const optUrl = (src: string, w: number) =>
  `/_next/image?url=${encodeURIComponent(src)}&amp;w=${w}&amp;q=75`;
const optSrcset = (src: string) => OPT_WIDTHS.map((w) => `${optUrl(src, w)} ${w}w`).join(", ");
const sizesFor = (src: string) => {
  if (/-wide\.\w+$/.test(src)) return "100vw";
  // project cards: one column on phones, two on tablets, three on desktop
  if (/-(?:card|cover|detail)\.\w+$/.test(src))
    return "(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 34vw";
  if (src.includes("/testimonials/")) return "52px";
  if (src.includes("/walkers/") || /-home\.\w+$/.test(src)) return "336px";
  return "(max-width: 700px) 100vw, 50vw";
};
const optimizeImages = (html: string) =>
  html
    .replace(/<img ([^>]*?)src="([^"]+)"/g, (tag, before: string, src: string) =>
      !RASTER.test(src) || /\bsrcset=/.test(tag)
        ? tag
        : `<img ${before}src="${optUrl(src, 828)}" srcset="${optSrcset(src)}" sizes="${sizesFor(src)}"`,
    )
    // <picture><source media="(max-width: 640px)" srcset="…"> on the projects page: phones only
    .replace(/<source ([^>]*?)srcset="([^"\s,]+)"/g, (tag, before: string, src: string) =>
      !RASTER.test(src) ? tag : `<source ${before}srcset="${optSrcset(src)}" sizes="100vw"`,
    );

/**
 * Renders one page of the redesign prototype.
 * The markup is server-rendered as-is; the page's own script (GSAP + Lenis setup,
 * clock, filters, form chips) runs once the animation libraries have loaded.
 * Links between redesign pages are plain <a> tags, so each page boots fresh.
 */
export default function RedesignPage({
  page,
  locale,
  id,
}: {
  page: RedesignSource;
  locale: string;
  id: string;
}) {
  // Of the shared pages only the blog is in both languages, so other links go to the English site.
  // Links to the Indonesian pages are written out as /id/... by scripts/sync-redesign.mjs.
  const withLocale = (s: string) =>
    s.replaceAll("/__L__/blog", `/${locale}/blog`).replaceAll("/__L__", "/en");
  // libs carry a ?v=<hash> for caching; the file name is what says which global it sets
  const globals = page.libs.map((l) => LIB_GLOBALS[l.split("?")[0]]).filter(Boolean);
  const ready = globals.map((g) => `window.${g}`).join(" && ") || "true";
  // Runs after hydration: drop images that failed to load (e.g. a host that blocks embedding),
  // so the card's fallback underneath shows instead of a broken-image box.
  const dropBroken = `document.querySelectorAll('.kreatale-redesign img:not([data-src])').forEach(function(img){ var bad=function(){ img.remove(); }; if (img.complete && !img.naturalWidth) bad(); else img.addEventListener('error', bad); });`;
  // Remembers where this visit started (first page, the site that sent them, UTM tags) for the
  // rest of the tab's session, so the contact form can say where an enquiry came from.
  const firstTouch = `try{ if(!sessionStorage.getItem('kt_src')){ var q=new URLSearchParams(location.search), utm={}; ['utm_source','utm_medium','utm_campaign','utm_term','utm_content','gclid','fbclid'].forEach(function(k){ var v=q.get(k); if(v) utm[k]=v; }); var ref=document.referrer; try{ if(ref && new URL(ref).host===location.host) ref=''; }catch(e){} sessionStorage.setItem('kt_src', JSON.stringify({ landingPage: location.pathname + location.search, referrer: ref, utm: utm })); } }catch(e){}`;
  const boot = `${firstTouch}\n${dropBroken}\n(function wait(){ if(!(${ready})) return setTimeout(wait, 30);\n${withLocale(page.script)}\n})();`;

  return (
    <>
      <style
        // the prototype's page stylesheet, with its fonts pointed at the self-hosted copies
        dangerouslySetInnerHTML={{ __html: localFonts(withLocale(page.css)) }}
      />
      <div
        className="kreatale-redesign"
        dangerouslySetInnerHTML={{
          __html: optimizeImages(lazyBelowHero(localFonts(withLocale(page.html)))),
        }}
      />
      {page.libs.map((l) => (
        <Script key={l} src={`/redesign/js/${l}`} strategy="afterInteractive" />
      ))}
      <Script id={`redesign-${id}`} strategy="afterInteractive">
        {boot}
      </Script>
    </>
  );
}
