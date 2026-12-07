import { buildPageMetadata, getStaticSlugs, renderSitePage } from "@/lib/page-renderer";

export const revalidate = 3600;

export async function generateStaticParams() {
  return (await getStaticSlugs("publications")).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return buildPageMetadata(["publications", slug]);
}

export default async function PublicationDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return renderSitePage(["publications", slug]);
}
