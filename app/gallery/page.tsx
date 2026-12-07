import { buildPageMetadata, renderSitePage } from "@/lib/page-renderer";

export const revalidate = 3600;

export async function generateMetadata() {
  return buildPageMetadata(["gallery"]);
}

export default async function GalleryRoutePage() {
  return renderSitePage(["gallery"]);
}
