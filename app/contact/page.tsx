import { buildPageMetadata, renderSitePage } from "@/lib/page-renderer";

export const revalidate = 3600;

export async function generateMetadata() {
  return buildPageMetadata(["contact"]);
}

export default async function ContactPage() {
  return renderSitePage(["contact"]);
}
