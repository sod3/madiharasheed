import { buildPageMetadata, getStaticSlugs, renderSitePage } from "@/lib/page-renderer";

export const revalidate = 300;

export async function generateStaticParams() {
  return (await getStaticSlugs("articles")).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return buildPageMetadata(["reflections", slug]);
}

export default async function ReflectionDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return renderSitePage(["reflections", slug]);
}
