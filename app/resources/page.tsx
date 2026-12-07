import { buildPageMetadata, renderSitePage } from "@/lib/page-renderer";

export const revalidate = 3600;

export async function generateMetadata() {
  return buildPageMetadata(["resources"]);
}

export default async function ResourcesPage() {
  return renderSitePage(["resources"]);
}
