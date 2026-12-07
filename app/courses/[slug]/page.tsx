import { buildPageMetadata, getStaticSlugs, renderSitePage } from "@/lib/page-renderer";

export const revalidate = 300;

export async function generateStaticParams() {
  return (await getStaticSlugs("courses")).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return buildPageMetadata(["courses", slug]);
}

export default async function CourseDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return renderSitePage(["courses", slug]);
}
