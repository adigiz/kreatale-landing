const decode = (s: string) =>
  s
    .replace(/<[^>]+>/g, "")
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .trim();

/** FAQPage markup, built from the questions on the page so the two never drift apart. */
export const faqSchema = (html: string) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [...html.matchAll(/<details data-faq="1"><summary>([\s\S]*?)<span[\s\S]*?<\/summary><p>([\s\S]*?)<\/p><\/details>/g)].map(
    ([, q, a]) => ({
      "@type": "Question",
      name: decode(q),
      acceptedAnswer: { "@type": "Answer", text: decode(a) },
    }),
  ),
});
