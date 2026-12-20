import { notFound } from "next/navigation";
import IdServicePage from "@/redesign/IdServicePage";
import { idPageMetadata } from "@/redesign/metadata";
import page from "@/redesign/generated/id-jasa-pembuatan-website-company-profile";

export const metadata = idPageMetadata("companyProfile");

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  // Indonesian only; next.config.ts sends /en/jasa-pembuatan-website-company-profile here
  if ((await params).locale !== "id") notFound();
  return <IdServicePage page={page} seo="companyProfile" />;
}
