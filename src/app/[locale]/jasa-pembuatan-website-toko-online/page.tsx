import { notFound } from "next/navigation";
import IdServicePage from "@/redesign/IdServicePage";
import { idPageMetadata } from "@/redesign/metadata";
import page from "@/redesign/generated/id-jasa-pembuatan-website-toko-online";

export const metadata = idPageMetadata("tokoOnline");

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  // Indonesian only; next.config.ts sends /en/jasa-pembuatan-website-toko-online here
  if ((await params).locale !== "id") notFound();
  return <IdServicePage page={page} seo="tokoOnline" />;
}
