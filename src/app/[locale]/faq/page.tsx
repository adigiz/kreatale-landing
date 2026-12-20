import RedesignPage from "@/redesign/RedesignPage";
import { faqSchema } from "@/redesign/faq-schema";
import faq from "@/redesign/generated/faq";

export default async function FAQPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema(faq.html)) }} />
      <RedesignPage page={faq} locale={locale} id="faq" />
    </>
  );
}
