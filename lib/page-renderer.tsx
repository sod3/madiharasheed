import type { Metadata } from "next";
import { notFound, unstable_rethrow } from "next/navigation";
import { absolute, courseCatalogue, courseForPage, item, list, origin, settings, type Catalogue } from "@/lib/content";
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

const links = [
  ["Home", ""],
  ["About", "about"],
  ["Writings", "reflections"],
  ["Sessions", "sessions"],
  ["Courses", "courses"],
  ["Contact", "contact"],
] as const;

export const descriptions: Record<string, [string, string]> = {
  "": [
    "",
    "Essays, field notes, and conversations from Madiha Rasheed on education, leadership, and community.",
  ],
  about: [
    "About",
    "Read Madiha Rasheed’s story, from school at The Citizens Foundation to her first ventures and the beliefs that shape her work.",
  ],
  "social-impact": [
    "Social Impact",
    "Explore Madiha Rasheed’s community work in civic education, youth development, women’s digital inclusion, and access to learning.",
  ],
  sessions: [
    "Sessions",
    "Find upcoming workshops, talks, and interactive discussions, with registration information and recaps of past sessions.",
  ],
  courses: [
    "Courses",
    "Explore guided courses in capability building, career readiness, and digital inclusion from Madiha Rasheed.",
  ],
  reflections: [
    "Writings",
    "Read Madiha Rasheed’s essays, research notes, and reflections on leadership, education, and access to opportunity.",
  ],
  publications: [
    "Publications",
    "Published reports, essays, research briefs, and authorized resources.",
  ],
  gallery: [
    "Certificates & Gallery",
    "See Madiha Rasheed’s certificates and photographs from leadership fellowships, mentorships, and community projects.",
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
    "Subscribe to The Writing Room for essays and workshop updates, or manage your newsletter subscription.",
  ],
  privacy: [
    "Privacy",
    "How the website handles inquiries, reviews, subscriptions, and privacy preferences.",
  ],
};

export const catalogue: Record<string, Catalogue> = {
  courses: "courses",
  sessions: "sessions",
  reflections: "articles",
  publications: "publications",
};

export async function resolveRoute(path: string[], query: Query = {}, allowAdminPreview = false) {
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
  const preview = allowAdminPreview && !!slug && q(query, "preview") === "1" && !!(await admin());
  const row = slug
    ? await (page === "courses" ? courseForPage(slug, preview) : item(catalogue[page], slug, preview))
    : null;
  if (slug && !row) notFound();
  return { page, slug, row, query, site, preview };
}

export async function buildPageMetadata(path: string[], query: Query = {}, allowAdminPreview = false): Promise<Metadata> {
  try {
    const { page, slug, row, site, preview } = await resolveRoute(path, query, allowAdminPreview);
    const [label, summary] = descriptions[page];
    const name = row ? text(row, "seo_title") || text(row, "title") : label;
    const title =
      name ? name + " | " + site.site_title : site.site_title + " | Writing, Sessions & Learning";
    const description = row ? text(row, "seo_description") || text(row, "summary") || summary : summary;
    const url = absolute("/" + page + (slug ? "/" + slug : ""));
    const rawImage = href(row?.image) || "/images/writing-room-social.jpg";
    const image = absolute(rawImage);
    const index =
      !row?.demo &&
      !preview &&
      !q(query, "invite") &&
      !q(query, "q") &&
      !q(query, "category") &&
      !q(query, "availability") &&
      page !== "newsletter" &&
      process.env.PRIVATE_PREVIEW !== "1";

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
        images: [
          {
            url: image,
            alt: row?.image
              ? text(row, "alt") || text(row, "title")
              : "An open journal with pages turning in violet light",
            ...(row?.image ? {} : { width: 1200, height: 630 }),
          },
        ],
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

export async function renderSitePage(path: string[], query: Query = {}, allowAdminPreview = false) {
  const { page, slug, row, site, preview } = await resolveRoute(path, query, allowAdminPreview);
  const basePath = "/" + page;
  const route = basePath + (slug ? "/" + slug : "");
  const analytics = process.env.GA_ID || "";
  const recordVisits = publicFormsConfigured();
  const order = site.nav_order
    .toLowerCase()
    .split(",")
    .map((value) => value.trim())
    .map((value) => (["writing", "insights", "reflections", "insights & reflections"].includes(value) ? "writings" : value));
  if (!order.includes("sessions") && order.includes("writings")) {
    order.splice(order.indexOf("writings") + 1, 0, "sessions");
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
      <Header title={site.site_title} links={nav} current={basePath} />
      <main id="main" className="site-main" tabIndex={-1} key={route}>
        {content}
      </main>
      <Footer site={site} current={basePath} />
      <PresentationEffects route={route} />
      {(analytics || recordVisits) && <Metrics id={analytics} path={route} record={recordVisits} />}
    </>
  );
}

export async function getStaticSlugs(type: Catalogue): Promise<string[]> {
  try {
    const rows = type === "courses" ? await courseCatalogue() : await list(type);
    return rows.map((r) => String(r.slug ?? "")).filter(Boolean);
  } catch {
    return [];
  }
}
