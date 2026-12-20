import RedesignPage, { type RedesignSource } from "./RedesignPage";
import { faqSchema } from "./faq-schema";
import { BASE_URL, SEO_ID, type SeoIdPage } from "./metadata";
import { breadcrumbs, orgRef } from "@/lib/schema";

/** An Indonesian service page: the page itself plus its service, breadcrumb and FAQ markup. */
export default function IdServicePage({ page, seo }: { page: RedesignSource; seo: SeoIdPage }) {
  const { path, name, description } = SEO_ID[seo];
  const url = `${BASE_URL}/id${path}`;
  const parent = { name: SEO_ID.website.name, url: `${BASE_URL}/id${SEO_ID.website.path}` };
  const schemas = [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      "@id": `${url}#service`,
      name,
      serviceType: name,
      description,
      url,
      provider: orgRef,
      areaServed: { "@type": "Country", name: "Indonesia" },
    },
    breadcrumbs([
      { name: "Beranda", url: `${BASE_URL}/id` },
      ...(seo === "website" ? [] : [parent]),
      { name, url },
    ]),
    faqSchema(page.html),
  ];
  return (
    <>
      {schemas.map((s) => (
        <script key={s["@type"]} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(s) }} />
      ))}
      <RedesignPage page={page} locale="id" id={`id-${seo}`} />
    </>
  );
}
