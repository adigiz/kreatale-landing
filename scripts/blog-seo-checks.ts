/**
 * On-page SEO checks for a blog post before it goes into the CMS.
 * `errors` block publishing; `warnings` are worth fixing but don't.
 *
 * The page renders the title as "<title> | Kreatale" and the excerpt as the meta description,
 * so their limits are set with that in mind.
 */

export type PostMeta = {
  title: string;
  slug: string;
  excerpt: string;
  category: string;
  locale: string;
  /** the search the post targets, e.g. "chatbot AI untuk bisnis" */
  keyword?: string;
};

export type SeoReport = { errors: string[]; warnings: string[]; words: number };

// pages a post may link to; blog posts are checked against the CMS separately
const SITE_PAGES = /^\/(en|id)\/(blog|services|projects|contact|about|faq|website-audit|privacy|terms)?\/?$/;

const text = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/gi, " ");
const words = (s: string) => s.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
/** keyword words worth matching: drop 1–2 letter words like "vs", "di" */
const keyTerms = (k: string) => words(k).filter((w) => w.length > 2);

export function checkPost(meta: PostMeta, content: string): SeoReport {
  const errors: string[] = [];
  const warnings: string[] = [];
  const body = text(content);
  const bodyWords = words(body);

  // title and description, as Google shows them
  if (meta.title.length > 60) errors.push(`Title is ${meta.title.length} characters; keep it to 60 or less (50 is better: the page adds " | Kreatale").`);
  else if (meta.title.length > 50) warnings.push(`Title is ${meta.title.length} characters; with " | Kreatale" it may be cut off in Google. 50 or less is safest.`);
  if (meta.excerpt.length < 110 || meta.excerpt.length > 160)
    errors.push(`Excerpt (the meta description) is ${meta.excerpt.length} characters; make it 110–160.`);
  if (meta.slug.length > 60 || meta.slug.split("-").length > 8) errors.push("Slug is too long; keep it to about 3–6 words.");

  // the target search
  if (!meta.keyword) errors.push('Add "keyword" (the target search) to the meta line.');
  else {
    const terms = keyTerms(meta.keyword);
    const inTitle = terms.filter((t) => words(meta.title).includes(t));
    if (inTitle.length < Math.ceil(terms.length * 0.66)) errors.push(`The title should contain the target search "${meta.keyword}" (or most of its words).`);
    const opening = bodyWords.slice(0, 120);
    const inOpening = terms.filter((t) => opening.includes(t));
    if (inOpening.length < Math.ceil(terms.length * 0.66)) errors.push(`Use the target search "${meta.keyword}" naturally in the first 100 words.`);
    const slugWords = meta.slug.split("-");
    if (!terms.some((t) => slugWords.includes(t))) warnings.push("The slug doesn't contain any word of the target search.");
    const h2Text = [...content.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/gi)].map((m) => words(text(m[1])));
    if (!h2Text.some((h) => terms.some((t) => h.includes(t)))) warnings.push("No <h2> mentions the topic; one heading that does helps readers and search engines.");
    const phrase = meta.keyword.toLowerCase();
    const count = body.toLowerCase().split(phrase).length - 1;
    if (count > Math.max(6, bodyWords.length / 150)) warnings.push(`"${meta.keyword}" appears ${count} times; that reads as keyword stuffing. Use it naturally.`);
  }

  // structure
  if (/<h1[\s>]/i.test(content)) errors.push("Remove <h1>; the page renders the title as the h1.");
  const h2 = (content.match(/<h2[\s>]/gi) || []).length;
  if (h2 < 3 || h2 > 8) errors.push(`Use 3–8 <h2> sections (found ${h2}).`);
  if (/<h([2-4])[^>]*>\s*<\/h\1>/i.test(content)) errors.push("There's an empty heading.");
  if (/<h4[\s>]/i.test(content) && !/<h3[\s>]/i.test(content)) warnings.push("<h4> used without <h3>; keep heading levels in order.");
  if (bodyWords.length < 600) errors.push(`Only ${bodyWords.length} words; posts should be at least 600, ideally 900–1,500.`);

  // links
  const hrefs = [...content.matchAll(/<a\s[^>]*href="([^"]+)"/gi)].map((m) => m[1]);
  const internal = hrefs.filter((h) => h.startsWith("/") || /^https:\/\/kreatale\.com\//.test(h)).map((h) => h.replace("https://kreatale.com", ""));
  const external = hrefs.filter((h) => /^https?:\/\//.test(h) && !h.startsWith("https://kreatale.com"));
  if (internal.length < 2) errors.push(`Link to at least 2 Kreatale pages (found ${internal.length}).`);
  for (const h of internal) {
    const path = h.split(/[?#]/)[0];
    if (!SITE_PAGES.test(path) && !/^\/(en|id)\/blog\/[a-z0-9-]+\/?$/.test(path)) errors.push(`Internal link "${h}" isn't a page on the site.`);
  }
  if (external.length < 1) errors.push("Link at least one source (the official page for any outside claim).");
  if (hrefs.some((h) => h.startsWith("http://"))) errors.push("Use https:// for every link.");
  if (/<a\s[^>]*>\s*(click here|here|klik di sini|di sini|read more|baca selengkapnya)\s*<\/a>/i.test(content))
    errors.push('Link text like "click here" says nothing; describe where the link goes.');

  // images
  for (const img of content.match(/<img\s[^>]*>/gi) || []) {
    if (!/\balt="[^"]+"/i.test(img)) errors.push("Every <img> needs a descriptive alt text.");
  }

  return { errors, warnings, words: bodyWords.length };
}

/** internal links to other blog posts must point at posts that are live */
export function blogLinks(content: string): { locale: string; slug: string }[] {
  return [...content.matchAll(/href="(?:https:\/\/kreatale\.com)?\/(en|id)\/blog\/([a-z0-9-]+)\/?"/gi)].map((m) => ({ locale: m[1], slug: m[2] }));
}
