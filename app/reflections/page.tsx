import { buildPageMetadata, renderSitePage } from "@/lib/page-renderer";

export const revalidate = 300;

export async function generateMetadata() {
  return buildPageMetadata(["reflections"]);
}

export default async function ReflectionsPage() {
  return renderSitePage(["reflections"]);
}
