import { OG_CONTENT_TYPE, OG_SIZE, pageCard } from "@/redesign/og";

export const alt = "Kreatale: Jasa pembuatan website";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function Image() {
  return pageCard({ lines: ["Jasa pembuatan", "website"], sticker: "Studio website di Jakarta", chars: ["maker", "dreamer"] });
}
