import { buildPageMetadata, renderSitePage } from "@/lib/page-renderer";

export const revalidate = 300;

export async function generateMetadata() {
  return buildPageMetadata(["sessions"]);
}

export default async function SessionsRoutePage() {
  return renderSitePage(["sessions"]);
}
