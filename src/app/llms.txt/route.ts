// /llms.txt (llmstxt.org): a short plain-text guide to the site for AI tools.
// Few AI crawlers read it yet, so it's a cheap extra, not a ranking factor.
// Facts here must match docs/marketing/studio-knowledge.md and the live pages.

import { BASE_URL, SEO, SEO_ID } from "@/redesign/metadata";

export const revalidate = 3600;

const page = (key: keyof typeof SEO, label?: string) =>
  `- [${label ?? SEO[key].en.title}](${BASE_URL}/en${SEO[key].path}): ${SEO[key].en.description}`;

export async function GET() {
  let posts: { title: string; slug: string; excerpt: string | null; locale: string }[] = [];
  try {
    const { getPublishedPosts } = await import("@/lib/cms/queries/posts");
    posts = (await getPublishedPosts()).map((r) => r.post);
  } catch (error) {
    console.error("llms.txt: could not load posts", error);
  }

  const postLines = posts.map(
    (p) => `- [${p.title}](${BASE_URL}/${p.locale}/blog/${p.slug})${p.locale === "id" ? " (Indonesian)" : ""}${p.excerpt ? `: ${p.excerpt}` : ""}`,
  );

  const body = `# Kreatale

> Kreatale is a small web and app studio in Jakarta, Indonesia, started in 2024. We design and build websites, online stores, web apps and mobile apps, do SEO and content, and look after sites after launch with care plans.

- We work on whatever fits the client: WordPress, WooCommerce, Shopify, Next.js, custom code, and React Native/Expo for mobile apps.
- 20+ projects for clients in Australia, the Netherlands, Japan, the United States, Kuwait and Indonesia.
- Clients talk directly to the people designing and building. The team is small on purpose.
- We reply to enquiries within one business day.
- Contact: info@kreatale.com, WhatsApp https://wa.me/628111545314, or ${BASE_URL}/en/contact

## Pages

${page("home", "Home")}
${page("services")}
${page("work")}
${page("about", "About")}
${page("faq", "FAQ")}
${page("websiteAudit", "Free website check")}
${page("contact", "Contact")}

## Pages in Indonesian

- [${SEO.home.id.title}](${BASE_URL}/id): ${SEO.home.id.description}
${Object.values(SEO_ID).map((p) => `- [${p.title}](${BASE_URL}/id${p.path}): ${p.description}`).join("\n")}

## Blog

${postLines.length ? postLines.join("\n") : `- [Blog](${BASE_URL}/en/blog)`}

## Optional

${page("privacy", "Privacy policy")}
${page("terms", "Terms of service")}
`;

  return new Response(body, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "public, max-age=3600",
    },
  });
}
