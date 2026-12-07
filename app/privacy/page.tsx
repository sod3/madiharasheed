import { buildPageMetadata, renderSitePage } from "@/lib/page-renderer";

export const revalidate = 86400;

export async function generateMetadata() {
  return buildPageMetadata(["privacy"]);
}

export default async function PrivacyPage() {
  return renderSitePage(["privacy"]);
}
