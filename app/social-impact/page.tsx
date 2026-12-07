import { buildPageMetadata, renderSitePage } from "@/lib/page-renderer";

export const revalidate = 3600;

export async function generateMetadata() {
  return buildPageMetadata(["social-impact"]);
}

export default async function SocialImpactPage() {
  return renderSitePage(["social-impact"]);
}
