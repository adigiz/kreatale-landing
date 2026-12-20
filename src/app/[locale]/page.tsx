import RedesignPage from "@/redesign/RedesignPage";
import { metadataFor } from "@/redesign/metadata";
import home from "@/redesign/generated/index";
import homeId from "@/redesign/generated/id-home";

export const generateMetadata = metadataFor("home");

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return <RedesignPage page={locale === "id" ? homeId : home} locale={locale} id="home" />;
}
