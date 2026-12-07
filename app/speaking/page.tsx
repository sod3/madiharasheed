import { buildPageMetadata, renderSitePage } from "@/lib/page-renderer";

export const revalidate = 3600;

export async function generateMetadata() {
  return buildPageMetadata(["speaking"]);
}

export default async function SpeakingPage() {
  return renderSitePage(["speaking"]);
}
