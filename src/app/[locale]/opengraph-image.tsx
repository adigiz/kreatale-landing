import { OG_CONTENT_TYPE, OG_SIZE, pageCard } from "@/redesign/og";

export const alt = "Kreatale";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function Image({ params }: { params: Promise<{ locale: string }> }) {
  if ((await params).locale === "id")
    return pageCard({ lines: ["Website & aplikasi", "untuk ide besar."], sticker: "Studio website & aplikasi · Jakarta", chars: ["maker", "shopper"] });
  return pageCard({ lines: ["Websites & apps", "for big ideas."], sticker: "Web & app studio · Jakarta", chars: ["maker", "shopper"] });
}
