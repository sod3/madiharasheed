import { buildPageMetadata, renderSitePage } from "@/lib/page-renderer";

export const revalidate = 3600;

export async function generateMetadata() {
  return buildPageMetadata(["publications"]);
}

export default async function PublicationsPage() {
  return renderSitePage(["publications"]);
}
