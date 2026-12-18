import Link from "next/link";
import { ArrowLeft, Briefcase, CalendarDays, Clock, Mail, MessageCircle, Mic, MonitorPlay } from "lucide-react";
import type { Row } from "@/db";
import { absolute, articleComments, collection, courseCatalogue, courseDetailData, list, type Catalogue } from "@/lib/content";
import {
  categories,
  date,
  href,
  isWorkshop,
  openCourse,
  phone,
  q,
  readings,
  stars,
  text,
  whatsapp,
  type Query,
  type Settings,
} from "@/lib/domain";
import { publicFormsConfigured } from "@/lib/security";
import { sampleCurriculum } from "@/lib/sample-courses";
import {
  Breadcrumb,
  CategoryLinks,
  ContactForm,
  Copy,
  Empty,
  Heading,
  Lines,
  Newsletter,
  Photo,
  ReadingContents,
  Schema,
  SectionHead,
} from "./editorial";
import { CoursesCatalogue } from "./courses";
import { Gallery } from "./gallery";
import { LineArt } from "./line-art";
import { BioLinks, Timeline } from "./profile";
import { AsyncForm, ReadTools, Registration, Reviews, SubscribeFields } from "./interactions";
import { NewsletterUnsubscribeForm } from "./newsletter-form";
import { PrivacyPreference } from "./site-metrics";
import { WritingCard, WritingsJournal } from "./writings";

export async function CataloguePage({ type, site, query }: { type: Exclude<Catalogue, "sessions">; site: Settings; query: Query }) {
  const courses = type === "courses";
  const allItems = await (courses ? courseCatalogue() : list(type));
  const filter = q(query, "category");
  const availability = q(query, "availability");
  const keyword = q(query, "q");

  const filtered = allItems.filter(
    (row) =>
      (!filter || row.category === filter) &&
      (!availability || row.availability === availability) &&
      (!keyword ||
        [row.title, row.summary, row.category, row.instructor, row.body].join(" ").toLowerCase().includes(keyword.toLowerCase())),
  );

  if (type === "articles") {
    return <WritingsJournal allItems={allItems} filtered={filtered} site={site} keyword={keyword} category={filter} availability={availability} />;
  }
  if (type === "courses") {
    return <CoursesCatalogue allItems={allItems} filtered={filtered} site={site} keyword={keyword} category={filter} availability={availability} />;
  }

  return (
    <>
      <Heading title="Publications" description="Published reports, research briefs, articles, and authorized resources." />
      <section className="shell section archive">
        {!!allItems.length && (
          <>
            <h2 className="sr">Published work</h2>
            <CategoryLinks path="/publications" active={filter} values={categories(allItems)} />
          </>
        )}
        {filtered.length ? (
          <div className="cards">
            {filtered.map((row) => (
              <article className="publication-card" key={row.id}>
                <Link className="cover" href={"/publications/" + row.slug} aria-label={text(row, "title")}>
                  <Photo src={row.image} alt={text(row, "alt")} />
                </Link>
                <p className="eyebrow">{row.category || "Publication"}</p>
                <h3>
                  <Link href={"/publications/" + row.slug}>{row.title}</Link>
                </h3>
                <p className="meta">{[row.publisher, date(row.issue_date)].filter(Boolean).join(" · ")}</p>
                <p>{row.summary}</p>
                <Link className="text-link" href={"/publications/" + row.slug}>
                  View publication
                </Link>
              </article>
            ))}
          </div>
        ) : allItems.length ? (
          <Empty title="No results match your filters">
            Try a different search term or clear the filters.
          </Empty>
        ) : (
          <Empty title="Publications coming soon">
            Research reports, articles, and other resources will appear here as they’re released.
          </Empty>
        )}
      </section>
    </>
  );
}

export async function CourseDetail({
  row,
  site,
  preview,
  query,
}: {
  row: Row;
  site: Settings;
  preview: boolean;
  query: Query;
}) {
  const sample = Boolean(row.demo);
  const { modules, batches: batchesRaw, reviews, distribution } = sample
    ? {
        modules: sampleCurriculum(text(row, "slug")),
        batches: [] as Row[],
        reviews: [] as Row[],
        distribution: [] as { id: number; rating: number; count: number }[],
      }
    : await courseDetailData(row.id, preview);

  const batches = [...batchesRaw].sort(
    (a, b) =>
      (!a.starts_on ? 1 : 0) - (!b.starts_on ? 1 : 0) ||
      String(a.starts_on ?? "").localeCompare(String(b.starts_on ?? "")) ||
      a.id - b.id,
  );
  const start = batches.find((batch) => batch.availability === "Open");
  const workshop = isWorkshop(row);
  const instructor = sample ? "" : row.instructor || site.author_name || "Madiha Rasheed";
  const faq = text(row, "faq")
    .split(/\r?\n/)
    .map((line) => line.split("|"))
    .filter((parts) => parts.length >= 2);
  const invite = q(query, "invite");

  return (
    <>
      {!preview && instructor && (
        <Schema
          value={{
            "@context": "https://schema.org",
            "@type": "Course",
            name: row.title,
            description: row.summary,
            url: absolute("/courses/" + row.slug),
            provider: { "@type": "Person", name: instructor },
            ...(row.review_count
              ? { aggregateRating: { "@type": "AggregateRating", ratingValue: row.average, reviewCount: row.review_count } }
              : {}),
          }}
        />
      )}
      <section className="page-heading course-detail-heading">
        <div className="shell">
          <Breadcrumb title={text(row, "title")} parent={workshop ? { label: "Sessions", path: "/sessions" } : { label: "Courses", path: "/courses" }} />
          <div className="detail-grid">
            <div>
              <p className="eyebrow">
                {row.category || (workshop ? "Workshop" : "Course")}
                {sample && <span className="badge">Sample course</span>}
                {preview && <span className="badge">Editor preview</span>}
              </p>
              <h1>{row.title}</h1>
              <p className="lead">{row.summary}</p>
              {instructor && (
                <p>
                  Facilitated by <strong>{instructor}</strong>
                </p>
              )}
              <div className="course-meta">
                {row.duration && (
                  <span>
                    <Clock size={17} />
                    {row.duration}
                  </span>
                )}
                {row.format && (
                  <span>
                    <MonitorPlay size={17} />
                    {row.format}
                  </span>
                )}
                {start?.starts_on && (
                  <span>
                    <CalendarDays size={17} />
                    {date(start.starts_on)}
                  </span>
                )}
              </div>
              {!!row.review_count && (
                <a href="#reviews" className="stars" aria-label={Number(row.average).toFixed(1) + " out of 5 stars"}>
                  {stars(Number(row.average))} {Number(row.average).toFixed(1)} ({row.review_count})
                </a>
              )}
            </div>
            <div className="detail-photo">
              {row.video ? (
                <video src={href(row.video)} poster={href(row.image)} controls playsInline preload="metadata" />
              ) : href(row.image) ? (
                <Photo src={row.image} alt={text(row, "alt")} hero />
              ) : (
                <div className="cover-art"><LineArt motif="contours" /></div>
              )}
            </div>
          </div>
        </div>
      </section>
      <div className={sample ? "reading section" : "shell section split course-detail-body"}>
        <div className="stack course-main">
          {row.body && (
            <section>
              <h2>{workshop ? "Workshop overview" : "Course overview"}</h2>
              <Copy source={row.body} />
            </section>
          )}
          {row.audience && (
            <section>
              <h2>Who this course is for</h2>
              <Lines source={row.audience} />
            </section>
          )}
          {row.outcomes && (
            <section>
              <h2>Learning outcomes</h2>
              <Lines source={row.outcomes} />
            </section>
          )}
          {!!modules.length && (
            <section>
              <h2>Curriculum</h2>
              <div className="accordion">
                {modules.map((module, index) => (
                  <details key={index}>
                    <summary>{module.title}</summary>
                    <div>
                      <Copy source={module.body} />
                    </div>
                  </details>
                ))}
              </div>
            </section>
          )}
          {!!batches.length && (
            <section>
              <h2>Batches and schedule</h2>
              <div className="accordion">
                {batches.map((batch) => (
                  <details key={batch.id}>
                    <summary>{[batch.title, date(batch.starts_on), batch.availability].filter(Boolean).join(" · ")}</summary>
                    <div>
                      <Copy source={batch.schedule || "Contact the instructor for schedule details."} />
                    </div>
                  </details>
                ))}
              </div>
            </section>
          )}
          {[
            ["Requirements", row.requirements],
            ["Benefits", row.benefits],
            ["About the instructor", !sample && (row.instructor_bio || site.intro_body)],
            ["Certificate", row.certificate],
          ]
            .filter(([, body]) => body)
            .map(([label, body]) => (
              <section key={String(label)}>
                <h2>{label}</h2>
                <Copy source={body} />
              </section>
            ))}
          {!!faq.length && (
            <section>
              <h2>Frequently asked questions</h2>
              <div className="accordion">
                {faq.map(([question, ...answers], index) => (
                  <details key={index}>
                    <summary>{question.trim()}</summary>
                    <div>
                      <Copy source={answers.join("|").trim()} />
                    </div>
                  </details>
                ))}
              </div>
            </section>
          )}
          {!sample && <Reviews
            course={row}
            items={reviews}
            distribution={distribution}
            allow={!preview}
            invite={/^[0-9a-f]{64}$/.test(invite) ? invite : ""}
          />}
        </div>
        {!sample && <Registration course={row} batches={batches} ready={!!phone(site.whatsapp)} open={openCourse(row) && !preview} />}
      </div>
    </>
  );
}

export async function ArticleDetail({ row, site, preview }: { row: Row; site: Settings; preview: boolean }) {
  const author = row.author || site.author_name || "Madiha Rasheed";
  const url = absolute("/reflections/" + row.slug);
  const commenting = !!row.comments_enabled && !preview && publicFormsConfigured();
  const [articles, comments] = await Promise.all([
    list("articles"),
    row.comments_enabled && !preview ? articleComments(row.id, preview) : Promise.resolve([]),
  ]);
  const related = articles
    .filter((article) => article.id !== row.id)
    .sort((a, b) => Number(b.category === row.category) - Number(a.category === row.category))
    .slice(0, 3);
  const lang = row.language === "ur" ? "ur" : "en";
  const direction = lang === "ur" ? "rtl" : "ltr";
  const image = href(row.image);
  const category = text(row, "category");
  const published = row.published_at || row.created_at;
  const publishedLabel = date(published);
  const readTime = text(row, "body").trim() ? readings(row.body) : "";

  return (
    <>
      {!preview && author && (
        <Schema
          value={{
            "@context": "https://schema.org",
            "@type": "Article",
            headline: row.title,
            description: row.summary,
            author: { "@type": "Person", name: author },
            datePublished: published,
            inLanguage: lang,
            mainEntityOfPage: url,
            ...(image ? { image: absolute(image) } : {}),
          }}
        />
      )}
      <article className="editorial-article">
        <header className="article-head">
          <div className="shell">
            <Breadcrumb title={text(row, "title")} parent={{ label: "Writings", path: "/reflections" }} />
            <div className="article-intro">
              <div className="article-topic">
                {/* Category filters use the journal’s server rewrite. */}
                {category ? (
                  <a className="writing-category article-category-link" href={"/reflections?category=" + encodeURIComponent(category)}>
                    {category}
                  </a>
                ) : <span className="writing-category">Reflection</span>}
                {preview && <span className="badge">Editor preview</span>}
              </div>
              <div className="article-title" lang={lang} dir={direction}>
                <h1>{row.title}</h1>
                {row.summary && <p className="lead">{row.summary}</p>}
              </div>
              <ul className="article-meta" aria-label="Article details" role="list">
                <li className="article-author">By {author}</li>
                {publishedLabel && <li><time dateTime={new Date(String(published)).toISOString()}>{publishedLabel}</time></li>}
                {readTime && <li className="writing-time"><Clock size={16} aria-hidden="true" />{readTime}</li>}
              </ul>
            </div>
          </div>
        </header>
        <figure className={"shell article-image" + (image && row.id > 0 ? "" : " editorial-photo")}>
          <Photo
            src={image || "/images/journal-cover.webp"}
            alt={image ? text(row, "alt") : ""}
            sizes="(max-width: 76rem) 89vw, 67rem"
            hero
          />
        </figure>
        <div className="shell article-layout">
          <ReadingContents source={row.body} language={lang} />
          <div className="article-column">
            <div id="reading-body" lang={lang} dir={direction}>
              <Copy source={row.body} article />
            </div>
            <footer className="article-footer">
              {!preview && <ReadTools url={url} title={text(row, "title")} />}
              {author && (
                <div className="byline">
                  <strong>{author}</strong>
                  {author === (site.author_name || site.site_title) && (
                    <Link className="text-link" href="/about">About the author</Link>
                  )}
                </div>
              )}
            </footer>
            {(commenting || comments.length > 0) && (
              <section className="inner-section">
                <h2>Join the conversation</h2>
                {comments.map((comment) => (
                  <article className="panel comment" key={comment.id}>
                    <strong>{comment.name}</strong> <time className="meta">{date(comment.created_at)}</time>
                    <p>{comment.body}</p>
                  </article>
                ))}
                {commenting && (
                  <AsyncForm endpoint="/api/comment" label="Submit comment">
                    <input type="hidden" name="article" value={text(row, "slug")} />
                    <div className="pair">
                      <label>
                        Name
                        <input name="name" required maxLength={120} />
                      </label>
                      <label>
                        Email
                        <input type="email" name="email" required />
                      </label>
                    </div>
                    <label>
                      Comment
                      <textarea name="body" rows={4} maxLength={2500} required />
                    </label>
                    <p className="muted">Comments are moderated before publication. Your email stays private.</p>
                  </AsyncForm>
                )}
              </section>
            )}
            {!related.length && (
              <nav className="article-return" aria-label="Writings archive">
                <Link className="text-link" href="/reflections"><ArrowLeft size={17} aria-hidden="true" />Back to Writings</Link>
              </nav>
            )}
          </div>
        </div>
      </article>
      {!!related.length && (
        <section className="section article-related" aria-labelledby="article-related-title">
          <div className="shell">
            <SectionHead id="article-related-title" title="Related articles" link={{ label: "Browse all writings", href: "/reflections" }} />
            <div className="writings-grid">
              {related.map((article) => <WritingCard key={article.id} row={article} />)}
            </div>
          </div>
        </section>
      )}
      <Newsletter site={site} />
    </>
  );
}

export function Publication({ row, site, preview }: { row: Row; site: Settings; preview: boolean }) {
  return (
    <>
      {!preview && /^books?$/i.test(text(row, "category")) && site.author_name && (
        <Schema
          value={{
            "@context": "https://schema.org",
            "@type": "Book",
            name: row.title,
            description: row.summary,
            author: { "@type": "Person", name: site.author_name },
            datePublished: row.issue_date,
            url: absolute("/publications/" + row.slug),
          }}
        />
      )}
      <section className="page-heading">
        <div className="shell">
          <Breadcrumb title={text(row, "title")} parent={{ label: "Publications", path: "/publications" }} />
          <div className="detail-grid">
            <div>
              <p className="eyebrow">
                {row.category || "Publication"}
                {preview && <span className="badge">Editor preview</span>}
              </p>
              <h1>{row.title}</h1>
              <p className="lead">{row.summary}</p>
              <p className="meta">{[row.publisher, date(row.issue_date)].filter(Boolean).join(" · ")}</p>
              <div className="actions downloads">
                {href(row.purchase_url) && (
                  <a className="button" href={href(row.purchase_url)} target="_blank" rel="noreferrer">
                    Find a copy
                  </a>
                )}
                {href(row.download_url) && (
                  <a className="button outline" href={href(row.download_url)}>
                    Download publication
                  </a>
                )}
                {href(row.reference_url) && (
                  <a className="text-link" href={href(row.reference_url)} target="_blank" rel="noreferrer">
                    View reference
                  </a>
                )}
              </div>
            </div>
            <div className="cover">
              <Photo src={row.image} alt={text(row, "alt")} hero />
            </div>
          </div>
        </div>
      </section>
      {row.body && (
        <article className="reading section">
          <h2>About this publication</h2>
          <Copy source={row.body} />
        </article>
      )}
    </>
  );
}

export async function Connect({
  site,
  query,
  speaking = false,
}: {
  site: Settings;
  query: Query;
  speaking?: boolean;
}) {
  const title = speaking ? "Speaking & collaboration" : "Get in touch";
  const formReady = publicFormsConfigured();
  const subject = q(query, "subject");
  const emailLink = "mailto:" + site.email + (subject ? "?subject=" + encodeURIComponent(subject.replace(/[\r\n]/g, " ")) : "");
  const whats = whatsapp(
    site.whatsapp,
    speaking
      ? "Assalamualaikum, Madiha. I’d like to talk about a speaking invitation or a workshop."
      : "Assalamualaikum, Madiha. I’d like to get in touch.",
  );
  const [appearances, photos] = speaking
    ? await Promise.all([collection("media_mentions"), collection("gallery_items")])
    : [[], []];
  const events = appearances.filter((row) => /speak|interview|event|workshop/i.test(text(row, "category")));
  const gallery = photos.filter((row) => /speak|event|workshop|media/i.test(text(row, "category"))).slice(0, 6);

  return (
    <>
      <Heading
        title={title}
        className={speaking ? "speaking-heading" : "contact-heading"}
        description={
          speaking
            ? "Invite me to lead a workshop, speak about youth leadership and capability building, or work with you on research and strategy."
            : "Get in touch about writing, workshops, research partnerships, or speaking invitations."
        }
      />
      <section className="shell section contact-grid">
        <div>
          {speaking ? (
            <>
              <Copy source={site.speaking_intro} />
              <h2 style={{ marginTop: "1.5rem" }}>Engagement formats</h2>
              <Lines source={site.speaking_types} />
              {site.speaking_topics && (
                <>
                  <h3 style={{ marginTop: "1.5rem" }}>Speaking topics</h3>
                  <Lines source={site.speaking_topics} />
                </>
              )}
              {!!events.length && (
                <>
                  <h3 style={{ marginTop: "1.5rem" }}>Previous engagements</h3>
                  <Timeline rows={events} />
                </>
              )}
              <BioLinks site={site} />
            </>
          ) : (
            <>
              <h2>Contact details</h2>
              <p className="muted" style={{ marginBottom: "1rem" }}>
                I’m based in Karachi, Pakistan, and available to work remotely or in person.
              </p>
            </>
          )}
          {(formReady || speaking) && site.email && (
            <a className="contact-option" href={emailLink}>
              <Mail size={20} />
              <span>
                <strong>Email</strong>
                <small>{site.email}</small>
              </span>
            </a>
          )}
          {href(site.linkedin) && (
            <a className="contact-option" href={href(site.linkedin)} target="_blank" rel="noreferrer">
              <Briefcase size={20} />
              <span>
                <strong>LinkedIn</strong>
                <small>View profile</small>
              </span>
            </a>
          )}
          {whats && (
            <a className="contact-option" href={whats} target="_blank" rel="noreferrer">
              <MessageCircle size={20} />
              <span>
                <strong>WhatsApp</strong>
                <small>Open a direct chat</small>
              </span>
            </a>
          )}
          {!speaking && site.show_speaking === "1" && (
            <Link className="contact-option" href="/speaking">
              <Mic size={20} />
              <span>
                <strong>Speaking &amp; collaboration</strong>
                <small>Explore workshops and panels</small>
              </span>
            </Link>
          )}
        </div>
        <div className="panel contact-panel">
          {formReady ? (
            <>
              <h2>{speaking ? "Invite Madiha" : "Send a message"}</h2>
              <ContactForm type={speaking ? "Speaking invitation" : q(query, "category")} subject={subject} />
            </>
          ) : (
            <>
              <h2>Reach out directly</h2>
              <p>Send a note about the people you’re working with and what you’d like to accomplish together.</p>
              <div className="actions downloads">
                {site.email && <a className="button" href={emailLink}>Send an email</a>}
                {!site.email && href(site.linkedin) && <a className="button" href={href(site.linkedin)} target="_blank" rel="noreferrer">Connect on LinkedIn</a>}
              </div>
            </>
          )}
        </div>
      </section>
      {!!gallery.length && (
        <section className="shell section">
          <SectionHead title="From previous engagements" />
          <Gallery items={gallery} />
        </section>
      )}
    </>
  );
}

export async function GalleryPage({ query }: { query: Query }) {
  const rows = await collection("gallery_items");
  const category = q(query, "category");
  const visible = rows.filter((row) => !category || row.category === category);
  return (
    <>
      <Heading
        title="Certificates & recognition"
        description="Original credentials from leadership programs, mentorships, and community outreach. Select a certificate to read it in the full-screen viewer."
        motif="pages"
      />
      <section className="shell section gallery-section">
        <h2 className="sr">Credential gallery</h2>
        <CategoryLinks path="/gallery" active={category} values={categories(rows)} />
        {visible.length ? (
          <Gallery items={visible} key={category} />
        ) : (
          <Empty title="No gallery items here yet">Certificates and photographs will appear here when published.</Empty>
        )}
      </section>
    </>
  );
}

export async function Resources({ query }: { query: Query }) {
  const rows = await collection("resources");
  const category = q(query, "category");
  const slug = q(query, "resource");
  const resource = rows.find((row) => row.gated && row.slug === slug);
  const visible = rows.filter((row) => !category || row.category === category);

  return (
    <>
      <Heading
        title="Free Resources"
        description="Toolkits, career planning exercises, and guides for building skills on your own or with a team."
      />
      <section className="shell section">
        {resource && (
          <div id="resource-form" className="panel resource-signup">
            <h2>Get {resource.title}</h2>
            <p>Enter your email and confirm your subscription to access the download.</p>
            <AsyncForm endpoint="/api/subscribe" label="Send me the link">
              <SubscribeFields resource={slug} />
            </AsyncForm>
          </div>
        )}
        <CategoryLinks path="/resources" active={category} values={categories(rows)} />
        {visible.length ? (
          <section aria-labelledby="available-resources">
            <h2 className="sr" id="available-resources">Available resources</h2>
            <div className="cards">
              {visible.map((row) => (
                <article className="panel resource" key={row.id}>
                  {row.image && <Photo src={row.image} alt={text(row, "alt")} />}
                  <p className="eyebrow">{row.category || "Resource"}</p>
                  <h3>{row.title}</h3>
                  <p>{row.summary}</p>
                  <a className="button outline" href={"/api/download/" + row.slug}>
                    {row.gated ? "Access resource" : "Download"}
                  </a>
                </article>
              ))}
            </div>
          </section>
        ) : (
          <Empty title="Resources are in preparation">
            Guides, worksheets, and strategy templates will appear here once published.
          </Empty>
        )}
      </section>
    </>
  );
}

export function NewsletterPage({ site, query }: { site: Settings; query: Query }) {
  const mode = q(query, "action");
  const token = q(query, "t");
  const slug = q(query, "resource");
  if (!["confirm", "unsubscribe", "access"].includes(mode) || !/^\d{1,12}\.[a-f0-9]{64}$/.test(token)) {
    return (
      <>
        <Newsletter
          site={site}
          standalone
          notice={mode ? "This link is incomplete. Subscribe below or manage your existing subscription." : undefined}
        />
        <section id="manage" className="shell section nl-manage-section" aria-labelledby="manage-subscription-title">
          <div className="nl-manage-card">
            <div>
              <h2 id="manage-subscription-title">Need to unsubscribe?</h2>
              <p>
                Enter the email address you subscribed with to stop receiving the newsletter. You can resubscribe at any time.
              </p>
            </div>
            <NewsletterUnsubscribeForm />
          </div>
        </section>
      </>
    );
  }
  return (
    <>
      <Heading
        title={
          mode === "unsubscribe"
            ? "Unsubscribe from the newsletter"
            : mode === "access"
              ? "Access your resource"
              : "Confirm your subscription"
        }
        description={
          mode === "unsubscribe"
            ? "Confirm below to stop receiving newsletter emails."
            : "Continue below to verify your email address."
        }
      />
      <section className="shell section">
        <div className="panel nl-action-panel">
          <AsyncForm
            endpoint="/api/newsletter"
            label={mode === "unsubscribe" ? "Confirm unsubscribe" : "Confirm email"}
            reset={false}
            download={mode !== "unsubscribe" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ? "/api/download/" + slug : ""}
          >
            <input type="hidden" name="mode" value={mode} />
            <input type="hidden" name="token" value={token} />
          </AsyncForm>
          <p className="muted" style={{ marginTop: "1rem" }}>
            <Link className="text-link" href="/reflections" prefetch={false}>
              Browse writings
            </Link>
          </p>
        </div>
      </section>
    </>
  );
}

export function Privacy() {
  return (
    <>
      <Heading title="Privacy" description="How the site handles inquiries, reviews, subscriptions, and usage data." />
      <div className="reading section stack">
        <section>
          <h2>Messages and reviews</h2>
          <p>
            The site uses contact details only to respond to inquiries and check whether you’re eligible to review a course. Approved reviews display your name, rating, and feedback. Your email address stays private.
          </p>
        </section>
        <section>
          <h2>Newsletter</h2>
          <p>
            The site records your consent and sends a confirmation email when email delivery is available. You can withdraw your consent at any time using the unsubscribe link in a newsletter email.
          </p>
        </section>
        <section>
          <h2>Site usage</h2>
          <p>
            The site measures anonymized page visits and registration clicks and uses short-lived rate limits to prevent abuse.
          </p>
          {process.env.GA_ID && <PrivacyPreference />}
        </section>
        <section>
          <h2>Questions</h2>
          <p>
            Use the{" "}
            <Link className="text-link" href="/contact">
              contact page
            </Link>{" "}
            to ask about your information.
          </p>
        </section>
      </div>
    </>
  );
}
