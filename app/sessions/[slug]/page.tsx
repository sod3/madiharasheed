import { buildPageMetadata, getStaticSlugs, renderSitePage } from "@/lib/page-renderer";

export const revalidate = 300;

export async function generateStaticParams() {
  return (await getStaticSlugs("sessions")).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return buildPageMetadata(["sessions", slug]);
}

export default async function SessionDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return renderSitePage(["sessions", slug]);
}
