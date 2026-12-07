import { revalidatePath, revalidateTag, unstable_cache } from "next/cache";
import { cache } from "react";
import { col, databaseConfigured, findMany, findOne, type Row } from "@/db";
import { defaults, isWorkshop, legacyPrototypeDefaults, previousHomepageDefaults, previousNavigationOrder, type Settings } from "./domain";
import { sampleCourses } from "./sample-courses";
import { archivedSessions } from "./sessions";
import {
  profileAchievements,
  profileExperiences,
  profileGalleryCertificates,
  profileMilestones,
  profileOrganizations,
  profileQualifications,
} from "./profile-data";

async function loadSettings(): Promise<Settings> {
  const result = { ...defaults };
  if (!databaseConfigured()) return result;
  try {
    const values = await findMany<{ key: keyof Settings; value: string }>("website_settings");
    for (const { key, value } of values) {
      if (!Object.hasOwn(result, key)) continue;
      const trimmed = String(value ?? "").trim();
      if (!trimmed && defaults[key]) continue;
      if (Object.hasOwn(legacyPrototypeDefaults, key) && trimmed === legacyPrototypeDefaults[key]) continue;
      if (Object.hasOwn(previousHomepageDefaults, key) && trimmed === previousHomepageDefaults[key]) continue;
      if (key === "nav_order" && trimmed === previousNavigationOrder) continue;
      result[key] = value;
    }
  } catch (err) {
    console.warn("[cms] settings fallback:", err instanceof Error ? err.message : err);
  }
  return result;
}

const getCachedSettings = unstable_cache(loadSettings, ["cms-settings"], {
  revalidate: 3600,
  tags: ["settings", "cms"],
});

export const settings = cache(async (): Promise<Settings> => getCachedSettings());

export const now = () => new Date().toISOString();

export function publishedFilter(stamp = now()) {
  return {
    visible: 1,
    demo: { $nin: [1, true, "1", "true"] },
    $or: [
      { published_at: null },
      { published_at: { $exists: false } },
      { published_at: { $lte: stamp } },
    ],
  };
}

export type Catalogue = "courses" | "articles" | "publications" | "sessions";

const reflectionSlug = "on-learning-and-growth";

const profileReflection = cache(async (): Promise<Row | null> => {
  const site = await settings();
  if (!site.intro_title.trim() || !site.philosophy.trim()) return null;
  return {
    id: -1,
    slug: reflectionSlug,
    title: site.intro_title,
    author: site.author_name || site.site_title,
    category: "Personal reflection",
    summary: "On mentorship, evidence-based research, and making skill development accessible.",
    body: site.philosophy,
    image: "/images/notes.webp",
    alt: "A fountain pen beside handwritten notes in dappled light",
  };
});

async function hydrateCourses(rows: Row[]): Promise<Row[]> {
  if (!rows.length || !databaseConfigured()) return rows;
  const catIds = [...new Set(rows.map((r) => Number(r.category_id)).filter(Boolean))];
  const courseIds = rows.map((r) => r.id);
  const [cats, reviewsCol] = await Promise.all([
    catIds.length ? findMany<{ id: number; title: string }>("course_categories", { id: { $in: catIds } }) : [],
    col("reviews"),
  ]);
  const catMap = new Map(cats.map((c) => [c.id, c.title]));
  const stats = await reviewsCol
    .aggregate<{ _id: number; review_count: number; average: number }>([
      { $match: { course_id: { $in: courseIds }, status: "published" } },
      { $group: { _id: "$course_id", review_count: { $sum: 1 }, average: { $avg: "$rating" } } },
    ])
    .toArray();
  const statMap = new Map(stats.map((s) => [s._id, s]));
  return rows.map((row) => {
    const stat = statMap.get(row.id);
    return {
      ...row,
      category: catMap.get(Number(row.category_id)) ?? "",
      review_count: stat?.review_count ?? 0,
      average: stat?.average ?? null,
    };
  });
}

async function hydrateArticles(rows: Row[]): Promise<Row[]> {
  if (!rows.length || !databaseConfigured()) return rows;
  const catIds = [...new Set(rows.map((r) => Number(r.category_id)).filter(Boolean))];
  const paths = rows.map((r) => "/reflections/" + String(r.slug));
  const [cats, eventsCol] = await Promise.all([
    catIds.length ? findMany<{ id: number; title: string }>("article_categories", { id: { $in: catIds } }) : [],
    col("analytics_events"),
  ]);
  const catMap = new Map(cats.map((c) => [c.id, c.title]));
  const views = await eventsCol
    .aggregate<{ _id: string; views: number }>([
      { $match: { event: "page_view", path: { $in: paths } } },
      { $group: { _id: "$path", views: { $sum: 1 } } },
    ])
    .toArray();
  const viewMap = new Map(views.map((v) => [v._id, v.views]));
  return rows.map((row) => ({
    ...row,
    category: catMap.get(Number(row.category_id)) ?? "",
    views: viewMap.get("/reflections/" + String(row.slug)) ?? 0,
  }));
}

async function hydrate(type: Catalogue, rows: Row[]): Promise<Row[]> {
  if (type === "courses") return hydrateCourses(rows);
  if (type === "articles") return hydrateArticles(rows);
  return rows;
}

async function loadList(type: Catalogue): Promise<Row[]> {
  const reflection = type === "articles" ? await profileReflection() : null;
  const fallback = type === "sessions" ? archivedSessions : reflection ? [reflection] : [];
  if (!databaseConfigured()) return fallback;
  try {
    const filter = publishedFilter(now());
    if (type === "sessions") {
      const [published, overrides] = await Promise.all([
        findMany(type, filter, { sort: { starts_at: -1, id: -1 }, limit: 150 }),
        findMany(type, { slug: { $in: archivedSessions.map((row) => row.slug) } }, { projection: { slug: 1 } }),
      ]);
      const overridden = new Set(overrides.map((row) => row.slug));
      return [...published, ...fallback.filter((row) => !overridden.has(row.slug))];
    }
    let rows: Row[];
    if (type === "courses") {
      rows = await findMany(type, filter, { sort: { featured: -1, position: 1, id: -1 }, limit: 150 });
    } else {
      const c = await col(type);
      rows = await c
        .aggregate<Row>([
          { $match: filter },
          { $addFields: { _sortAt: { $ifNull: ["$published_at", "$created_at"] } } },
          { $sort: { _sortAt: -1 } },
          { $limit: 150 },
          { $project: { _id: 0, _sortAt: 0 } },
        ])
        .toArray();
    }
    const hydrated = await hydrate(type, rows);
    if (!reflection || rows.some((row) => row.slug === reflectionSlug)) return hydrated;
    const override = await findOne(type, { slug: reflectionSlug }, { projection: { slug: 1 } });
    return override ? hydrated : [...hydrated, reflection];
  } catch (err) {
    console.warn("[cms] list fallback:", err instanceof Error ? err.message : err);
    return fallback;
  }
}

const listCacheFor = {
  sessions: unstable_cache(() => loadList("sessions"), ["cms-list-sessions"], { revalidate: 300, tags: ["catalogue:sessions", "cms"] }),
  courses: unstable_cache(() => loadList("courses"), ["cms-list-courses"], { revalidate: 300, tags: ["catalogue:courses", "reviews", "cms"] }),
  articles: unstable_cache(() => loadList("articles"), ["cms-list-articles"], { revalidate: 300, tags: ["catalogue:articles", "settings", "cms"] }),
  publications: unstable_cache(() => loadList("publications"), ["cms-list-publications"], { revalidate: 600, tags: ["catalogue:publications", "cms"] }),
};

export const list = cache(async (type: Catalogue): Promise<Row[]> => listCacheFor[type]());

async function loadItem(type: Catalogue, slug: string, preview = false): Promise<Row | null> {
  const fallback = type === "sessions"
    ? archivedSessions.find((row) => row.slug === slug) ?? null
    : type === "articles" && slug === reflectionSlug ? await profileReflection() : null;
  if (!databaseConfigured()) return fallback;
  try {
    const filter = preview ? { slug } : { slug, ...publishedFilter(now()) };
    const doc = await findOne(type, filter);
    if (!doc) {
      if (fallback && !(await findOne(type, { slug }, { projection: { slug: 1 } }))) return fallback;
      return null;
    }
    const [hydrated] = await hydrate(type, [doc]);
    return hydrated;
  } catch (err) {
    console.warn("[cms] item fallback:", err instanceof Error ? err.message : err);
    return fallback;
  }
}

export const item = cache(async (type: Catalogue, slug: string, preview = false): Promise<Row | null> => {
  if (preview) return loadItem(type, slug, true);
  return unstable_cache(
    () => loadItem(type, slug, false),
    ["cms-item", type, slug],
    {
      revalidate: type === "publications" ? 600 : 300,
      tags: [`catalogue:${type}`, `item:${type}:${slug}`, ...(type === "courses" ? ["reviews"] : []), "cms"],
    },
  )();
});

export const courseCatalogue = cache(async (): Promise<Row[]> => {
  return (await list("courses")).filter((row) => !isWorkshop(row));
});

export async function courseForPage(slug: string, preview: boolean): Promise<Row | null> {
  const course = await item("courses", slug, preview);
  if (course) return course;
  const sample = sampleCourses.find((row) => row.slug === slug);
  return sample && !(await courseCatalogue()).length ? sample : null;
}

async function loadCourseDetailData(courseId: number) {
  if (!databaseConfigured()) {
    return {
      modules: [] as { title: string; body: string }[],
      batches: [] as Row[],
      reviews: [] as Row[],
      distribution: [] as { id: number; rating: number; count: number }[],
    };
  }
  const [modules, batches, reviews, distribution] = await Promise.all([
    findMany<{ title: string; body: string }>(
      "course_modules",
      { course_id: courseId },
      { sort: { position: 1, id: 1 }, projection: { _id: 0, title: 1, body: 1 } },
    ),
    findMany("course_batches", { course_id: courseId }, { sort: { starts_on: 1, id: 1 } }),
    (async () => {
      const reviewsCol = await col("reviews");
      return reviewsCol
        .aggregate<Row>([
          { $match: { course_id: courseId, status: "published" } },
          { $lookup: { from: "review_votes", localField: "id", foreignField: "review_id", as: "_votes" } },
          { $addFields: { helpful: { $size: "$_votes" } } },
          { $sort: { created_at: -1, id: -1 } },
          { $limit: 9 },
          { $project: { _id: 0, id: 1, name: 1, rating: 1, title: 1, body: 1, reply: 1, created_at: 1, helpful: 1 } },
        ])
        .toArray();
    })(),
    (async () => {
      const reviewsCol = await col("reviews");
      const dist = await reviewsCol
        .aggregate<{ _id: number; count: number }>([
          { $match: { course_id: courseId, status: "published" } },
          { $group: { _id: "$rating", count: { $sum: 1 } } },
        ])
        .toArray();
      return dist.map((d) => ({ id: d._id, rating: d._id, count: d.count }));
    })(),
  ]);
  return { modules, batches, reviews, distribution };
}

export const courseDetailData = cache(async (courseId: number, preview = false) => {
  if (preview) return loadCourseDetailData(courseId);
  return unstable_cache(
    () => loadCourseDetailData(courseId),
    ["cms-course-detail", String(courseId)],
    { revalidate: 300, tags: [`course-detail:${courseId}`, "catalogue:courses", "reviews", "cms"] },
  )();
});

async function loadArticleComments(articleId: number): Promise<Row[]> {
  if (!databaseConfigured()) return [];
  return findMany(
    "comments",
    { article_id: articleId, status: "published" },
    { sort: { id: -1 }, limit: 50, projection: { _id: 0, id: 1, name: 1, body: 1, created_at: 1 } },
  );
}

export const articleComments = cache(async (articleId: number, preview = false): Promise<Row[]> => {
  if (preview) return loadArticleComments(articleId);
  return unstable_cache(
    () => loadArticleComments(articleId),
    ["cms-article-comments", String(articleId)],
    { revalidate: 300, tags: [`article-comments:${articleId}`, "comments", "cms"] },
  )();
});

type Collection =
  | "organizations"
  | "professional_experiences"
  | "achievements"
  | "qualifications"
  | "milestones"
  | "media_mentions"
  | "testimonials"
  | "gallery_items"
  | "resources";

const profileFallbacks: Partial<Record<Collection, Row[]>> = {
  organizations: profileOrganizations,
  professional_experiences: profileExperiences,
  achievements: profileAchievements,
  qualifications: profileQualifications,
  milestones: profileMilestones,
  gallery_items: profileGalleryCertificates,
};

async function loadCollection(type: Collection): Promise<Row[]> {
  if (!databaseConfigured()) {
    return profileFallbacks[type] ?? [];
  }
  try {
    if (type === "gallery_items") {
      const records = await findMany(type, {}, { sort: { position: 1, id: 1 }, limit: 150 });
      const images = new Set(records.map((row) => row.image).filter(Boolean));
      const builtIn = profileGalleryCertificates.filter((row) => !images.has(row.image));
      return [...builtIn, ...records.filter((row) => row.visible === 1)];
    }
    let result = await findMany(type, { visible: 1 }, { sort: { position: 1, id: 1 }, limit: 150 });
    if (type === "professional_experiences" && result.length) {
      const orgIds = [...new Set(result.map((r) => Number(r.organization_id)).filter(Boolean))];
      const orgs = orgIds.length
        ? await findMany<{ id: number; title: string; image: string }>("organizations", { id: { $in: orgIds }, visible: 1 })
        : [];
      const orgMap = new Map(orgs.map((o) => [o.id, o]));
      result = result.map((row) => {
        const org = orgMap.get(Number(row.organization_id));
        return { ...row, organization: org?.title ?? null, logo: org?.image ?? null };
      });
    }
    if (!result.length && profileFallbacks[type]) {
      return profileFallbacks[type]!;
    }
    return result;
  } catch (err) {
    console.warn("[cms] collection fallback:", err instanceof Error ? err.message : err);
    return profileFallbacks[type] ?? [];
  }
}

export const collection = cache(async (type: Collection): Promise<Row[]> =>
  unstable_cache(
    () => loadCollection(type),
    ["cms-collection", type],
    { revalidate: 3600, tags: [`collection:${type}`, "cms"] },
  )(),
);

export function revalidateCms(tags: string[] = ["cms"]) {
  try {
    for (const tag of new Set(tags)) {
      revalidateTag(tag, { expire: 0 });
    }
    revalidatePath("/", "layout");
  } catch {
    // Ignore outside Next.js server request contexts.
  }
}

export function origin() {
  const raw =
    process.env.SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL
      : process.env.VERCEL_URL
        ? "https://" + process.env.VERCEL_URL
        : "http://localhost:3000");
  return new URL(raw).origin;
}

export function absolute(path: string) {
  return new URL(path, origin()).href;
}
