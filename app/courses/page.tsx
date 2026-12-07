import { buildPageMetadata, renderSitePage } from "@/lib/page-renderer";

export const revalidate = 300;

export async function generateMetadata() {
  return buildPageMetadata(["courses"]);
}

export default async function CoursesPage() {
  return renderSitePage(["courses"]);
}
