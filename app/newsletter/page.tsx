import type { Query } from "@/lib/domain";
import { buildPageMetadata, renderSitePage } from "@/lib/page-renderer";

export const dynamic = "force-dynamic";

export async function generateMetadata({ searchParams }: { searchParams: Promise<Query> }) {
  return buildPageMetadata(["newsletter"], await searchParams, false);
}

export default async function NewsletterRoutePage({ searchParams }: { searchParams: Promise<Query> }) {
  return renderSitePage(["newsletter"], await searchParams, false);
}
