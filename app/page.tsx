import { buildPageMetadata, renderSitePage } from "@/lib/page-renderer";

export const revalidate = 300;

export async function generateMetadata() {
  return buildPageMetadata([]);
}

export default async function HomePage() {
  return renderSitePage([]);
}
