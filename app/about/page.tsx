import { buildPageMetadata, renderSitePage } from "@/lib/page-renderer";

export const revalidate = 3600;

export async function generateMetadata() {
  return buildPageMetadata(["about"]);
}

export default async function AboutPage() {
  return renderSitePage(["about"]);
}
