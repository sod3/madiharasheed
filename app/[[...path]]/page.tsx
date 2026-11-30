import type { Metadata } from "next";
import { notFound, unstable_rethrow } from "next/navigation";
import { absolute, courseForPage, item, origin, settings, type Catalogue } from "@/lib/content";
import { defaults, href, q, text, type Query } from "@/lib/domain";
import { admin, publicFormsConfigured } from "@/lib/security";
import { Footer } from "@/components/editorial";
import { Metrics } from "@/components/site-metrics";
import { Header } from "@/components/navigation";
import { Home } from "@/components/home";
import { About, SocialImpact } from "@/components/profile";
import { PresentationEffects } from "@/components/presentation-effects";
import { SessionDetail, SessionsPage } from "@/components/sessions";
import {
  ArticleDetail,
  CataloguePage,
  Connect,
  CourseDetail,
  GalleryPage,
  NewsletterPage,
  Privacy,
  Publication,
  Resources,
} from "@/components/pages";

export const dynamic = "force-dynamic";

const links = [
  ["Home", ""],
  ["Writing", "reflections"],
  ["Sessions", "sessions"],
  ["Courses", "courses"],
  ["About", "about"],
  ["Social Impact", "social-impact"],
  ["Contact", "contact"],
] as const;

const descriptions: Record<string, [string, string]> = {
  "": [
    "",
    "Essays, field notes, and conversations from Madiha Rasheed on education, leadership, and community.",
  ],
  about: [
    "About",
    "Meet Madiha Rasheed and explore the education, research, and community work behind her writing and sessions.",
  ],
  "social-impact": ["Social Impact", "Explore Madiha Rasheed’s community work in civic education, youth development, women’s digital inclusion, and access to learning."],
  sessions: [
    "Sessions",
    "Find upcoming workshops, talks, and interactive discussions, with registration information and recaps of past sessions.",
  ],
  courses: [
    "Courses",
    "Explore guided courses in capability building, career readiness, and digital inclusion from Madiha Rasheed.",
  ],
  reflections: [
    "Writing",
    "Read Madiha Rasheed’s essays, research notes, and reflections on leadership, education, and access to opportunity.",
  ],
  publications: [
    "Publications",
    "Published reports, essays, research briefs, and authorized resources.",
  ],
  gallery: [
    "Certificates & Gallery",
    "Verified original certificates and milestone visuals from leadership fellowships, mentorships, and community impact programs.",
  ],
  speaking: [
    "Speaking & Collaboration",
    "Invite Madiha Rasheed to speak, facilitate workshops, or collaborate on capability building and research initiatives.",
  ],
  resources: [
    "Free Resources",
    "Practical frameworks, toolkits, and educational resources for personal and organizational growth.",
  ],
  contact: [
    "Contact",
    "Connect with Madiha Rasheed regarding capability building, workshops, speaking, research, or collaboration.",
  ],
  newsletter: [
    "Newsletter",
    "Subscribe or manage your newsletter subscription for dispatches on capability building, leadership, and growth.",
  ],
  privacy: [
    "Privacy",
    "How the website handles inquiries, reviews, subscriptions, and privacy preferences.",
  ],
};

const catalogue: Record<string, Catalogue> = {
  courses: "courses",
  sessions: "sessions",
  reflections: "articles",
  publications: "publications",
};

type Props = { params: Promise<{ path?: string[] }>; searchParams: Promise<Query> };

async function resolve(props: Props) {
  const [{ path = [] }, query] = await Promise.all([props.params, props.searchParams]);
  const page = path[0] ?? "";
  const slug = path[1];
  if (path.length > 2 || !Object.hasOwn(descriptions, page) || (path.length === 2 && !Object.hasOwn(catalogue, page))) {
    notFound();
  }
  const site = await settings();
  if (
    (page === "gallery" && site.show_gallery !== "1") ||
    (page === "resources" && site.show_resources !== "1") ||
    (page === "speaking" && site.show_speaking !== "1")
  ) {
    notFound();
  }
  const preview = !!slug && q(query, "preview") === "1" && !!(await admin());
  const row = slug
    ? await (page === "courses" ? courseForPage(slug, preview) : item(catalogue[page], slug, preview))
    : null;
  if (slug && !row) notFound();
  return { page, slug, row, query, site, preview };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  try {
    const { page, slug, row, site, preview, query } = await resolve(props);
    const [label, summary] = descriptions[page];
    const name = row ? text(row, "seo_title") || text(row, "title") : label;
    const title =
      name ? name + " | " + site.site_title : site.site_title + " | Writing, Sessions & Learning";
    const description = row ? text(row, "seo_description") || text(row, "summary") || summary : summary;
    const url = absolute("/" + page + (slug ? "/" + slug : ""));
    const rawImage = href(row?.image) || "/images/journal-cover.webp";
    const image = absolute(rawImage);
    const index = !row?.demo && !preview && !q(query, "invite") && !q(query, "q") &&
      !q(query, "category") && !q(query, "availability") && page !== "newsletter" && process.env.PRIVATE_PREVIEW !== "1";

    return {
      title,
      description,
      metadataBase: new URL(origin()),
      alternates: { canonical: url },
      robots: { index, follow: index },
      openGraph: {
        type: page === "reflections" && row ? "article" : "website",
        title,
        description,
        url,
        siteName: site.site_title,
        images: [{ url: image, alt: row?.image ? text(row, "alt") || text(row, "title") : "An open notebook and fountain pen on a lavender desk", ...(row?.image ? {} : { width: 1440, height: 1080 }) }],
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: [image],
      },
    };
  } catch (err) {
    unstable_rethrow(err);
    return { title: defaults.site_title };
  }
}

export default async function Page(props: Props) {
  const { page, slug, row, query, site, preview } = await resolve(props);
  const path = "/" + page;
  const route = path + (slug ? "/" + slug : "");
  const analytics = process.env.GA_ID || "";
  const recordVisits = publicFormsConfigured();
  const order = site.nav_order
    .toLowerCase()
    .split(",")
    .map((value) => value.trim())
    .map((value) => (["insights", "reflections", "insights & reflections"].includes(value) ? "writing" : value));
  if (!order.includes("sessions") && order.includes("writing")) {
    order.splice(order.indexOf("writing") + 1, 0, "sessions");
  }
  const nav = links.map(([label, segment]) => ({ label, href: "/" + segment }));
  const position = (label: string) => order.indexOf(label.toLowerCase()) + 1 || order.length + 1;
  nav.sort((a, b) => position(a.label) - position(b.label));

  let content: React.ReactNode;
  switch (page) {
    case "":
      content = <Home site={site} />;
      break;
    case "about":
      content = <About site={site} />;
      break;
    case "social-impact":
      content = <SocialImpact site={site} />;
      break;
    case "sessions":
      content = row ? <SessionDetail row={row} preview={preview} /> : <SessionsPage site={site} />;
      break;
    case "courses":
      content = row ? (
        <CourseDetail row={row} site={site} preview={preview} query={query} />
      ) : (
        <CataloguePage site={site} type="courses" query={query} />
      );
      break;
    case "reflections":
      content = row ? (
        <ArticleDetail row={row} site={site} preview={preview} />
      ) : (
        <CataloguePage site={site} type="articles" query={query} />
      );
      break;
    case "publications":
      content = row ? (
        <Publication row={row} site={site} preview={preview} />
      ) : (
        <CataloguePage site={site} type="publications" query={query} />
      );
      break;
    case "gallery":
      content = <GalleryPage query={query} />;
      break;
    case "contact":
      content = <Connect site={site} query={query} />;
      break;
    case "speaking":
      content = <Connect site={site} query={query} speaking />;
      break;
    case "resources":
      content = <Resources query={query} />;
      break;
    case "newsletter":
      content = <NewsletterPage site={site} query={query} />;
      break;
    case "privacy":
      content = <Privacy />;
      break;
  }

  return (
    <>
      <Header title={site.site_title} links={nav} current={path} />
      <main id="main" className="site-main" tabIndex={-1} key={route}>{content}</main>
      <Footer site={site} />
      <PresentationEffects route={route} />
      {(analytics || recordVisits) && <Metrics id={analytics} path={route} record={recordVisits} />}
    </>
  );
}
