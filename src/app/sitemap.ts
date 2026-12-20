import { MetadataRoute } from "next";
import { SEO_ID } from "@/redesign/metadata";
import { getPublishedPosts } from "@/lib/cms/queries/posts";

// rebuilt hourly, so posts published straight to the CMS appear without a redeploy
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://kreatale.com";
  const currentDate = new Date().toISOString();
  const locales = ["en", "id"]; // Available locales

  // Most site pages are English only (their /id versions redirect to /en), so each is listed once
  const page = (
    path: string,
    changeFrequency: "weekly" | "monthly" | "yearly",
    priority: number,
  ) => ({
    url: `${baseUrl}/en${path}`,
    lastModified: currentDate,
    changeFrequency,
    priority,
  });
  const staticPages = [
    // the home page is in both languages
    ...locales.map((locale) => ({
      url: `${baseUrl}/${locale}`,
      lastModified: currentDate,
      changeFrequency: "weekly" as const,
      priority: 1,
      alternates: {
        languages: { en: `${baseUrl}/en`, id: `${baseUrl}/id`, "x-default": `${baseUrl}/en` },
      },
    })),
    // service pages written only in Indonesian
    ...Object.values(SEO_ID).map(({ path }) => ({
      url: `${baseUrl}/id${path}`,
      lastModified: currentDate,
      changeFrequency: "monthly" as const,
      priority: 0.9,
    })),
    page("/projects", "weekly", 0.9),
    page("/services", "monthly", 0.8),
    page("/about", "monthly", 0.8),
    page("/contact", "monthly", 0.8),
    page("/website-audit", "monthly", 0.8),
    page("/faq", "monthly", 0.7),
    page("/privacy", "yearly", 0.3),
    page("/terms", "yearly", 0.3),
    // the blog index is in both languages
    ...locales.map((locale) => ({
      url: `${baseUrl}/${locale}/blog`,
      lastModified: currentDate,
      changeFrequency: "weekly" as const,
      priority: 0.8,
      alternates: {
        languages: { en: `${baseUrl}/en/blog`, id: `${baseUrl}/id/blog`, "x-default": `${baseUrl}/en/blog` },
      },
    })),
  ];

  // Blog posts are written per language, so each one is listed under its own locale
  const blogPages: MetadataRoute.Sitemap = [];
  for (const locale of locales) {
    try {
      for (const { post } of await getPublishedPosts(locale)) {
        blogPages.push({
          url: `${baseUrl}/${locale}/blog/${post.slug}`,
          lastModified: post.updatedAt?.toISOString() || currentDate,
          changeFrequency: "monthly",
          priority: 0.6,
        });
      }
    } catch (err) {
      console.warn("Sitemap: could not fetch posts (e.g. build without DB):", err);
    }
  }

  return [...staticPages, ...blogPages];
}
