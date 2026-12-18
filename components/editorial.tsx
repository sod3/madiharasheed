import Link from "next/link";
import { ArrowRight, ArrowUp, ArrowUpRight, BookOpen, Clock, Mail, MonitorPlay, ChevronRight, ChevronDown, Search } from "lucide-react";
import type { Row } from "@/db";
import { date, href, inquiryTypes, isWorkshop, readings, text, whatsapp, type Settings } from "@/lib/domain";
import { AsyncForm } from "./interactions";
import { LineArt } from "./line-art";
import { Brand } from "./navigation";
import { NewsletterSubscribeForm } from "./newsletter-form";

const responsiveVariants: Record<string, { srcSet: string; sizes: string }> = {
  "/images/notes.webp": {
    srcSet: "/images/notes-480.webp 480w, /images/notes-800.webp 800w, /images/notes-1080.webp 1080w, /images/notes.webp 1280w",
    sizes: "(max-width: 44rem) 92vw, 48vw",
  },
  "/images/writing-desk.webp": {
    srcSet: "/images/writing-desk-480.webp 480w, /images/writing-desk-800.webp 800w, /images/writing-desk-960.webp 960w, /images/writing-desk.webp 1120w",
    sizes: "(max-width: 44rem) 92vw, 42vw",
  },
  "/images/writing-workshop.webp": {
    srcSet: "/images/writing-workshop-480.webp 480w, /images/writing-workshop-720.webp 720w, /images/writing-workshop-960.webp 960w, /images/writing-workshop.webp 1280w",
    sizes: "(max-width: 44rem) 100vw, 45vw",
  },
  "/images/journal-cover.webp": {
    srcSet: "/images/journal-cover-480.webp 480w, /images/journal-cover-720.webp 720w, /images/journal-cover-1080.webp 1080w, /images/journal-cover.webp 1440w",
    sizes: "(max-width: 44rem) 100vw, 65rem",
  },
  "/images/writing-room-hero.webp": {
    srcSet: "/images/writing-room-hero-640.webp 640w, /images/writing-room-hero-1080.webp 1080w, /images/writing-room-hero.webp 1402w",
    sizes: "(max-width: 46rem) 100vw, 54vw",
  },
};

export function Photo({ src, alt = "", hero = false, srcSet, sizes }: {
  src?: unknown;
  alt?: string;
  hero?: boolean;
  srcSet?: string;
  sizes?: string;
}) {
  const url = href(src);
  const variant = url ? responsiveVariants[url] : undefined;
  return url ? (
    // CMS images may use arbitrary approved hosts. Fixed-ratio layouts reserve space for the source.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={url}
      srcSet={srcSet ?? variant?.srcSet}
      sizes={sizes ?? variant?.sizes}
      alt={alt}
      width={hero ? 1120 : 960}
      height={hero ? 1400 : 640}
      loading={hero ? "eager" : "lazy"}
      fetchPriority={hero ? "high" : "auto"}
      decoding={hero ? "sync" : "async"}
    />
  ) : (
    <div className="placeholder" aria-hidden="true">
      <BookOpen size={34} strokeWidth={1.3} />
    </div>
  );
}

export function Breadcrumb({ title, parent }: { title: string; parent?: { label: string; path: string } }) {
  return (
    <nav className="breadcrumb" aria-label="Breadcrumb">
      <Link href="/">Home</Link>
      <ChevronRight size={14} aria-hidden="true" />
      {parent && (
        <>
          <Link href={parent.path}>{parent.label}</Link>
          <ChevronRight size={14} aria-hidden="true" />
        </>
      )}
      <span aria-current="page">{title}</span>
    </nav>
  );
}

export function Heading({
  title,
  description,
  children,
  motif,
  image,
  imageAlt,
  className = "",
}: {
  title: string;
  description: string;
  children?: React.ReactNode;
  motif?: Parameters<typeof LineArt>[0]["motif"];
  image?: string;
  imageAlt?: string;
  className?: string;
}) {
  return (
    <section className={"page-heading " + className}>
      <div className="shell">
        <Breadcrumb title={title} />
        <div className="page-heading-layout">
          <div>
            <h1>{title}</h1>
            <p className="lead">{description}</p>
            {children}
          </div>
          {image ? (
            <figure className="section-cover editorial-photo"><Photo src={image} alt={imageAlt} hero /></figure>
          ) : motif && <div className="page-heading-art"><LineArt motif={motif} /></div>}
        </div>
      </div>
    </section>
  );
}

export function SectionHead({
  id,
  title,
  description,
  link,
}: {
  id?: string;
  title: React.ReactNode;
  description?: string;
  link?: { label: string; href: string };
}) {
  return (
    <div className="section-head">
      <div>
        <h2 className="heading-rule" id={id} data-reveal="">{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {link && (
        <Link className="text-link" href={link.href} prefetch={false}>
          {link.label} <ArrowRight size={16} aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}

export function Empty({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="empty">
      <BookOpen size={25} strokeWidth={1.4} aria-hidden="true" />
      <h2>{title}</h2>
      <p>{children}</p>
    </div>
  );
}

function paragraphs(source: unknown) {
  return String(source ?? "").trim().split(/\r?\n\s*\r?\n/).filter(Boolean);
}

export function ReadingContents({ source, language = "en" }: { source: unknown; language?: "en" | "ur" }) {
  const sections = paragraphs(source).flatMap((part, index) =>
    part.startsWith("## ") ? [{ id: "article-section-" + index, title: part.trim().split(/\r?\n/)[0].slice(3) }] : [],
  );
  if (sections.length < 2 || String(source).trim().split(/\s+/).length < 650) return null;
  return (
    <nav aria-label="In this article" className="reading-section-nav">
      <strong>In this article</strong>
      <ol lang={language} dir={language === "ur" ? "rtl" : "ltr"}>
        {sections.map(({ id, title }) => <li key={id}><a href={"#" + id}>{title}</a></li>)}
      </ol>
    </nav>
  );
}

export function Copy({ source, article = false, firstBlock = false }: { source: unknown; article?: boolean; firstBlock?: boolean }) {
  const blocks = paragraphs(source);
  return (
    <div className="prose">
      {(firstBlock ? blocks.slice(0, 1) : blocks)
        .map((part, index) => {
          const lines = part.trim().split(/\r?\n/);
          if (lines[0].startsWith("## ")) {
            return (
              <div key={index}>
                {article ? <h2 id={"article-section-" + index} tabIndex={-1}>{lines[0].slice(3)}</h2> : <h3>{lines[0].slice(3)}</h3>}
                {lines.length > 1 && <p>{lines.slice(1).join("\n")}</p>}
              </div>
            );
          }
          if (lines.every((line) => line.startsWith("- "))) {
            return (
              <ul key={index}>
                {lines.map((line, idx) => (
                  <li key={idx}>{line.slice(2)}</li>
                ))}
              </ul>
            );
          }
          if (article && lines.every((line) => line === ">" || line.startsWith("> "))) {
            return <blockquote key={index}><p>{lines.map((line) => line.replace(/^> ?/, "")).join("\n")}</p></blockquote>;
          }
          if (article && /^(?:“[\s\S]+”|"[\s\S]+"|«[\s\S]+»)$/.test(part.trim())) {
            return <blockquote key={index}><p>{part}</p></blockquote>;
          }
          return <p key={index}>{part}</p>;
        })}
    </div>
  );
}

export function Lines({ source }: { source: unknown }) {
  return (
    <ul>
      {String(source ?? "")
        .split(/\r?\n/)
        .map((line) => line.replace(/^[-•]\s*/, "").trim())
        .filter(Boolean)
        .map((line, index) => (
          <li key={index}>{line}</li>
        ))}
    </ul>
  );
}

export function Schema({ value }: { value: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(value).replace(/</g, "\\u003c") }} />;
}

export function CourseEntry({ row, featured = false, heading: Title = "h3" }: { row: Row; featured?: boolean; heading?: "h3" | "h4" }) {
  const path = "/courses/" + row.slug;
  const image = href(row.image);
  const workshop = isWorkshop(row);
  const category = row.category || (workshop ? "Workshop" : "Course");
  const status = row.demo ? "Sample course" : row.availability;
  const format = row.format !== status ? row.format : "";
  const action = row.demo ? "Preview curriculum" : workshop ? "Workshop details" : "View curriculum";

  return (
    <article className={featured ? "course-entry course-entry-featured" : "course-entry"}>
      <div className="course-entry-meta">
        <p className="eyebrow">{category}</p>
        {(status || row.duration || format) && (
          <ul className="course-entry-facts" aria-label={workshop ? "Workshop information" : "Course information"}>
            {status && <li className="course-entry-status">{status}</li>}
            {row.duration && <li><Clock size={15} aria-hidden="true" />{row.duration}</li>}
            {format && <li><MonitorPlay size={15} aria-hidden="true" />{format}</li>}
          </ul>
        )}
      </div>
      <div className="course-entry-main">
        <div className="course-entry-copy">
          {featured && <p className="course-entry-featured-label">{workshop ? "Featured workshop" : "Featured course"}</p>}
          <Title className="course-entry-title"><Link href={path}>{row.title}</Link></Title>
          {row.summary && <p className="course-entry-summary">{row.summary}</p>}
          <div className="course-entry-byline">
            {row.instructor && <span>With {row.instructor}</span>}
            {!row.demo && row.price && <strong>{row.price}</strong>}
            {!row.demo && !!row.review_count && (
              <span className="stars"><span aria-hidden="true">★</span> {Number(row.average).toFixed(1)} ({row.review_count} {Number(row.review_count) === 1 ? "review" : "reviews"})</span>
            )}
          </div>
          <Link className="text-link learning-entry-link" href={path} aria-label={action + " for " + row.title}>
            {action} <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        {image && (
          <Link className="course-entry-photo" href={path} tabIndex={-1} aria-hidden="true">
            <Photo src={image} alt={text(row, "alt")} />
          </Link>
        )}
      </div>
    </article>
  );
}

export function JournalCard({ row, compact = false, featured = false }: { row: Row; compact?: boolean; featured?: boolean }) {
  const path = "/reflections/" + row.slug;
  const image = href(row.image);
  return (
    <article className={compact ? "journal-card journal-card-compact" : "journal-card"}>
      {!compact && (
        <Link href={path} className={"card-image" + (image && row.id > 0 ? "" : " editorial-photo")} tabIndex={-1} aria-hidden="true" prefetch={false}>
          <Photo src={image || "/images/journal-cover-720.webp"} />
        </Link>
      )}
      <div className="journal-copy">
        <p className="eyebrow">{row.category || "Reflection"}</p>
        <div lang={text(row, "language")} dir={row.language === "ur" ? "rtl" : "ltr"}>
          <h3>
            <Link href={path} prefetch={false}>{row.title}</Link>
          </h3>
          {row.summary && <p>{row.summary}</p>}
        </div>
        <p className="meta">{[row.author, date(row.published_at || row.created_at), readings(row.body)].filter(Boolean).join(" · ")}</p>
        {featured && <Link className="text-link" href={path} prefetch={false} aria-label={"Read the reflection " + text(row, "title")}>Read the reflection</Link>}
      </div>
    </article>
  );
}

export function Filters({
  path,
  query,
  category,
  options,
  availability = "",
  states = [],
}: {
  path: string;
  query: string;
  category: string;
  options: string[];
  availability?: string;
  states?: string[];
}) {
  const searchLabel = path === "/courses" ? "Search courses" : "Search writings";
  return (
    <form action={path} className="filters" method="get" role="search" aria-label={searchLabel}>
      <div className="search">
        <Search size={18} aria-hidden="true" />
        <input
          type="search"
          name="q"
          aria-label={searchLabel}
          placeholder={searchLabel}
          defaultValue={query}
        />
        <button className="button small">Search</button>
      </div>
      {!!options.length && (
        <label>
          Category
          <span className="select">
            <select name="category" defaultValue={category}>
              <option value="">All categories</option>
              {options.map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
            <ChevronDown size={15} aria-hidden="true" />
          </span>
        </label>
      )}
      {!!states.length && (
        <label>
          Availability
          <span className="select">
            <select name="availability" defaultValue={availability}>
              <option value="">Any availability</option>
              {states.map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
            <ChevronDown size={15} />
          </span>
        </label>
      )}
      {(query || category || availability) && (
        <a href={path} className="text-link">
          Clear filters
        </a>
      )}
    </form>
  );
}

export function CategoryLinks({ path, active, values }: { path: string; active: string; values: string[] }) {
  return values.length ? (
    <nav className="categories" aria-label="Filter by category">
      {["", ...values].map((value) => (
        <a
          key={value}
          href={path + (value ? "?category=" + encodeURIComponent(value) : "")}
          aria-current={active === value ? "page" : undefined}
        >
          {value || "All"}
        </a>
      ))}
    </nav>
  ) : null;
}

export function Newsletter({ site, standalone = false, notice }: { site: Settings; standalone?: boolean; notice?: string }) {
  const Title = standalone ? "h1" : "h2";
  return (
    <section className="newsletter tone-purple" id="newsletter" aria-labelledby="newsletter-title">
      <div className="shell">
        {standalone && <Breadcrumb title="Newsletter" />}
        <div className="newsletter-grid">
          <div className="newsletter-copy">
            <span className="newsletter-mark" aria-hidden="true"><Mail size={23} strokeWidth={1.45} /></span>
            <Title className="newsletter-title" id="newsletter-title" data-reveal="">{site.newsletter_title}</Title>
            <p className="newsletter-greeting">Assalamualaikum,</p>
            <p className="newsletter-description">{site.newsletter_description}</p>
            <p className="newsletter-signoff">Warmly,<span>Madiha</span></p>
          </div>

          <div className="newsletter-subscribe">
            {notice && <p className="newsletter-notice">{notice}</p>}
            <NewsletterSubscribeForm />
            <nav className="newsletter-form-links" aria-label="Newsletter preferences">
              <Link href="/privacy" prefetch={false}>Privacy policy</Link>
              <Link href="/newsletter#manage" prefetch={false}>Unsubscribe</Link>
            </nav>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ContactForm({ type, subject = "" }: { type: string; subject?: string }) {
  return (
    <AsyncForm endpoint="/api/contact" label="Send message">
      <div className="pair">
        <label>
          Full name
          <input name="name" required autoComplete="name" placeholder="Your name" maxLength={120} />
        </label>
        <label>
          Email address
          <input type="email" name="email" required autoComplete="email" placeholder="you@example.com" maxLength={254} />
        </label>
      </div>
      <label>
        Subject
        <input name="title" required maxLength={180} defaultValue={subject} />
      </label>
      <label>
        Inquiry category
        <span className="select">
          <select name="category" defaultValue={inquiryTypes.includes(type) ? type : "General inquiry"}>
            {inquiryTypes.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
          <ChevronDown size={15} />
        </span>
      </label>
      <label>
        Your message
        <textarea
          name="body"
          rows={6}
          maxLength={6000}
          required
          placeholder="Share details about your program, workshop, event, or inquiry..."
        />
      </label>
    </AsyncForm>
  );
}

function FooterSocial({ site }: { site: Settings }) {
  const whats = whatsapp(site.whatsapp, "Assalamualaikum, Madiha. I’d like to talk about working together.");
  const socials = [
    ["LinkedIn", site.linkedin],
    ["Instagram", site.instagram],
    ["Facebook", site.facebook],
    ["YouTube", site.youtube],
    ["More links", site.other_social],
    ["WhatsApp", whats],
  ].map(([label, url]) => ({ label, url: href(url) })).filter(({ url }) => url);

  return socials.length ? (
    <nav className="footer-social" aria-label="Social links">
      <ul role="list">
        {socials.map(({ label, url }) => (
          <li key={label}>
            <a href={url} target="_blank" rel="noreferrer">
              {label} <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </nav>
  ) : null;
}

export function Footer({ site, current }: { site: Settings; current: string }) {
  const navigation = [
    {
      id: "footer-explore",
      title: "Explore",
      links: [
        { label: "Writings", path: "/reflections" },
        { label: "Sessions", path: "/sessions" },
        { label: "Courses", path: "/courses" },
        { label: "Publications", path: "/publications" },
        { label: "Resources", path: "/resources", visible: site.show_resources === "1" },
      ],
    },
    {
      id: "footer-about",
      title: "About & contact",
      links: [
        { label: "About", path: "/about" },
        { label: "Social impact", path: "/social-impact" },
        { label: "Certificates", path: "/gallery", visible: site.show_gallery === "1" },
        { label: "Speaking", path: "/speaking", visible: site.show_speaking === "1" },
        { label: "Newsletter", path: "/newsletter" },
        { label: "Contact", path: "/contact" },
      ],
    },
  ];

  return (
    <footer className="footer tone-purple">
      <div className="shell">
        <div className="footer-grid">
          <div className="footer-profile">
            <Brand title={site.site_title} />
            <p>Writing, conversations, and learning initiatives. Based in Karachi, Pakistan.</p>
            {site.email && <a className="footer-email" href={"mailto:" + site.email}><Mail size={16} aria-hidden="true" /> {site.email}</a>}
            <FooterSocial site={site} />
          </div>
          {navigation.map(({ id, title, links }) => (
            <nav className="footer-nav" key={id} aria-labelledby={id}>
              <p className="footer-nav-title" id={id}>{title}</p>
              <ul role="list">
                {links.filter(({ visible }) => visible !== false).map(({ label, path }) => (
                  <li key={path}>
                    <Link prefetch={false} href={path} aria-current={current === path ? "page" : undefined}>{label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="footer-end">
          <p>© {new Date().getUTCFullYear()} {site.site_title}</p>
          <nav aria-label="Site information">
            <Link prefetch={false} href="/privacy" aria-current={current === "/privacy" ? "page" : undefined}>Privacy policy</Link>
            <Link prefetch={false} href="/admin">Editor sign-in</Link>
            <a href="#top">Back to top <ArrowUp size={15} aria-hidden="true" /></a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
