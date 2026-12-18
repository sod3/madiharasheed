import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import type { Row } from "@/db";
import { categories, date, href, readings, text, type Settings } from "@/lib/domain";
import { Empty, Filters, Heading, Newsletter, Photo } from "./editorial";
import { FieldNotes } from "./field-notes";

const writingsPath = "/reflections";

export function WritingCard({ row, featured = false }: { row: Row; featured?: boolean }) {
  const cover = href(row.image);
  const title = text(row, "title");
  const Title = featured ? "h2" : "h3";
  const language = row.language === "ur" ? "ur" : "en";
  const published = row.published_at || row.created_at;
  const publishedLabel = date(published);
  const readTime = text(row, "body").trim() ? readings(row.body) : "";
  const coverImage = (
    <div className={"writing-card-cover" + (cover && row.id > 0 ? "" : " editorial-photo")}>
      <Photo
        src={cover || "/images/journal-cover.webp"}
        alt={cover ? text(row, "alt") : ""}
        hero={featured}
        sizes={featured ? "(max-width: 48rem) 89vw, (max-width: 88rem) 47vw, 41rem" : "(max-width: 44rem) 89vw, (max-width: 68rem) 43vw, 26rem"}
      />
    </div>
  );

  return (
    <article className={featured ? "writing-card writing-card-featured" : "writing-card"}>
      {!featured && coverImage}
      <div className="writing-card-copy">
        {featured && <p className="eyebrow section-kicker">Featured writing</p>}
        <div className="writing-metadata">
          <span className="writing-category">{row.category || "Reflection"}</span>
          {readTime && <span className="writing-time"><Clock size={15} aria-hidden="true" />{readTime}</span>}
        </div>
        <div className="writing-card-text" lang={language} dir={language === "ur" ? "rtl" : "ltr"}>
          <Title><Link className="writing-title-link" href={writingsPath + "/" + row.slug} prefetch={false}>{title}</Link></Title>
          {row.summary && <p className="writing-card-summary">{row.summary}</p>}
        </div>
        <div className="writing-card-footer">
          {(row.author || publishedLabel) && (
            <p className="writing-credit">
              {row.author && <span>{row.author}</span>}
              {publishedLabel && <time dateTime={new Date(String(published)).toISOString()}>{publishedLabel}</time>}
            </p>
          )}
          {featured ? (
            <span className="writing-card-action" aria-hidden="true">Read the article <ArrowRight size={18} /></span>
          ) : (
            <ArrowRight className="writing-card-arrow" size={19} aria-hidden="true" />
          )}
        </div>
      </div>
      {featured && coverImage}
    </article>
  );
}

export function WritingsJournal({ allItems, filtered, site, keyword, category, availability }: {
  allItems: Row[];
  filtered: Row[];
  site: Settings;
  keyword: string;
  category: string;
  availability: string;
}) {
  const hasFilters = Boolean(keyword || category || availability);
  const featured = hasFilters ? undefined : allItems.find((row) => Number(row.featured) === 1) ?? allItems[0];
  const articles = filtered.filter((row) => row.id !== featured?.id);
  const popular = hasFilters ? [] : articles
    .filter((row) => Number(row.views) > 0)
    .sort((left, right) => Number(right.views) - Number(left.views))
    .slice(0, 3);

  return (
    <>
      <Heading
        title="Writings"
        description="Essays, research notes, and personal reflections on leadership, education, and access to opportunity."
        className="writings-heading"
      />
      <div className="shell section writings-archive">
        {allItems.length > 0 && (
          <Filters
            path={writingsPath}
            query={keyword}
            category={category}
            options={categories(allItems)}
            availability={availability}
          />
        )}
        {featured && <WritingCard row={featured} featured />}
        {articles.length > 0 && (
          <section className="writings-list" aria-labelledby="writings-list-title">
            <div className="writings-list-heading">
              <h2 id="writings-list-title" data-reveal="">{hasFilters ? "Search results" : "Recent writing"}</h2>
              <p className="meta">{articles.length} {articles.length === 1 ? "article" : "articles"}</p>
            </div>
            <div className="writings-grid">
              {articles.map((row) => <WritingCard row={row} key={row.id} />)}
            </div>
          </section>
        )}
        {!filtered.length && (allItems.length ? (
          <Empty title="No articles match your filters">Try a different search term or clear the filters.</Empty>
        ) : <FieldNotes />)}
        {popular.length > 0 && (
          <section className="writings-popular" aria-labelledby="writings-popular-title">
            <h2 id="writings-popular-title" data-reveal="">Most-read reflections</h2>
            <ol role="list">
              {popular.map((row) => (
                <li key={row.id}>
                  <Link href={writingsPath + "/" + row.slug} prefetch={false}>
                    <span lang={row.language === "ur" ? "ur" : "en"} dir={row.language === "ur" ? "rtl" : "ltr"}>{row.title}</span>
                    <ArrowRight size={17} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        )}
      </div>
      <Newsletter site={site} />
    </>
  );
}
