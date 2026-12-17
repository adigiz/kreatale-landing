// Shared schema.org nodes. Pages refer to the company and the site by @id, so search engines
// and AI crawlers see one Kreatale entity instead of a fresh copy on every page.
// Only state what's visible on the site (Google: structured data must match the page).

import { BASE_URL, SEO } from "@/redesign/metadata";

export const ORG_ID = `${BASE_URL}/#organization`;
export const SITE_ID = `${BASE_URL}/#website`;

export const orgRef = { "@id": ORG_ID };

export function siteGraph(locale: string) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": ORG_ID,
        name: "Kreatale",
        url: `${BASE_URL}/`,
        logo: {
          "@type": "ImageObject",
          url: `${BASE_URL}/kreatale-logo-primary.svg`,
        },
        description: SEO.home[locale === "id" ? "id" : "en"].description,
        foundingDate: "2024",
        email: "info@kreatale.com",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Jakarta",
          addressCountry: "ID",
        },
        sameAs: [
          "https://www.instagram.com/kreatale",
          "https://www.tiktok.com/@kreatale",
          "https://www.linkedin.com/company/kreatale",
        ],
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "customer service",
          email: "info@kreatale.com",
          availableLanguage: ["en", "id"],
        },
      },
      {
        // Google reads the preferred site name from WebSite markup on the home page
        "@type": "WebSite",
        "@id": SITE_ID,
        name: "Kreatale",
        url: `${BASE_URL}/`,
        inLanguage: ["en", "id"],
        publisher: orgRef,
      },
    ],
  };
}

export function breadcrumbs(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: it.url,
    })),
  };
}
