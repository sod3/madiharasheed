import type { Query } from "@/lib/domain";
import { buildPageMetadata, renderSitePage } from "@/lib/page-renderer";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ path?: string[] }>; searchParams: Promise<Query> };

export async function generateMetadata(props: Props) {
  const [{ path = [] }, query] = await Promise.all([props.params, props.searchParams]);
  return buildPageMetadata(path, query, true);
}

export default async function DynamicRoutePage(props: Props) {
  const [{ path = [] }, query] = await Promise.all([props.params, props.searchParams]);
  return renderSitePage(path, query, true);
}
