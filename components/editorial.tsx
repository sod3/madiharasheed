import Link from "next/link";
import { BookOpen, Check, Clock, Feather, MonitorPlay, ChevronRight, ChevronDown, Search } from "lucide-react";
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
  className = "",
}: {
  title: string;
  description: string;
  children?: React.ReactNode;
  motif?: Parameters<typeof LineArt>[0]["motif"];
  image?: string;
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
            <figure className="section-cover editorial-photo"><Photo src={image} hero /></figure>
          ) : motif && <div className="page-heading-art"><LineArt motif={motif} /></div>}
        </div>
      </div>
    </section>
  );
}

export function SectionHead({
  title,
  description,
  link,
}: {
  title: React.ReactNode;
  description?: string;
  link?: { label: string; href: string };
}) {
  return (
    <div className="section-head">
      <div>
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {link && (
        <Link className="text-link" href={link.href} prefetch={false}>
          {link.label}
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

export function ReadingContents({ source }: { source: unknown }) {
  const sections = paragraphs(source).flatMap((part, index) =>
    part.startsWith("## ") ? [{ id: "article-section-" + index, title: part.trim().split(/\r?\n/)[0].slice(3) }] : [],
  );
  if (sections.length < 2 || String(source).trim().split(/\s+/).length < 650) return null;
  return (
    <nav aria-label="In this article" className="reading-section-nav">
      <strong>In this article</strong>
      <ol>{sections.map(({ id, title }) => <li key={id}><a href={"#" + id}>{title}</a></li>)}</ol>
    </nav>
  );
}

export function Copy({ source, article = false }: { source: unknown; article?: boolean }) {
  return (
    <div className="prose">
      {paragraphs(source)
        .map((part, index) => {
          const lines = part.trim().split(/\r?\n/);
          if (lines[0].startsWith("## ")) {
            return (
              <div key={index}>
                {article ? <h2 id={"article-section-" + index}>{lines[0].slice(3)}</h2> : <h3>{lines[0].slice(3)}</h3>}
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

export function CourseCard({ row }: { row: Row }) {
  const path = "/courses/" + row.slug;
  const workshop = isWorkshop(row);
  const action = row.demo ? "Preview curriculum" : workshop ? "Workshop details" : "View curriculum";
  return (
    <article className="course-card">
      <Link href={path} className="card-image" tabIndex={-1} aria-hidden="true">
        {href(row.image) ? <Photo src={row.image} alt={text(row, "alt")} /> : <div className="cover-art"><LineArt motif="contours" /></div>}
      </Link>
      <div className="card-body">
        <p className="eyebrow">
          {row.category || (workshop ? "Workshop" : "Course")}
          {!!row.demo && <span className="badge">Sample course</span>}
        </p>
        <h3>
          <Link href={path}>{row.title}</Link>
        </h3>
        <p>{row.summary}</p>
        {row.instructor && <p className="muted">With {row.instructor}</p>}
        <div className="course-meta">
          {row.duration && (
            <span>
              <Clock size={15} />
              {row.duration}
            </span>
          )}
          {row.format && (
            <span>
              <MonitorPlay size={15} />
              {row.format}
            </span>
          )}
        </div>
        <div className="card-foot">
          {!row.demo && <span>
            {row.price && <strong>{row.price} </strong>}
            {row.review_count ? (
              <span className="stars">
                ★ {Number(row.average).toFixed(1)} ({row.review_count})
              </span>
            ) : (
              <small>{row.availability}</small>
            )}
          </span>}
          <Link className="text-link" href={path} aria-label={action + " for " + row.title}>
            {action}
          </Link>
        </div>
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
  return (
    <form action={path} className="filters" method="get">
      <div className="search">
        <Search size={18} aria-hidden="true" />
        <input
          type="search"
          name="q"
          aria-label="Search by title"
          placeholder={path === "/courses" ? "Search courses" : "Search writing"}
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
            <ChevronDown size={15} />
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

function NewsletterHeading({ title }: { title: string }) {
  const words = title.trim().split(/\s+/);
  if (words.length < 2) return <>{title}</>;
  const last = words.pop();
  return (
    <>
      {words.join(" ")} <em>{last}</em>
    </>
  );
}

export function Newsletter({ site }: { site: Settings }) {
  const author = site.author_name || site.site_title || "Madiha Rasheed";
  return (
    <section className="newsletter tone-purple" id="newsletter" aria-labelledby="newsletter-title">
      <div className="shell newsletter-grid">
        <div className="newsletter-copy">
          <p className="eyebrow section-kicker">The Writing Room · Newsletter</p>
          <h2 id="newsletter-title">
            <NewsletterHeading title={site.newsletter_title} />
          </h2>
          <figure className="newsletter-quote">
            <blockquote>
              “Thoughtful essays, field notes, and invitations to learn—written slowly for readers building a life of purpose.”
            </blockquote>
            <figcaption>
              <strong>{author}</strong>
              <span>Writer, Researcher &amp; Facilitator · Karachi</span>
            </figcaption>
          </figure>
          <p className="newsletter-description">{site.newsletter_description}</p>
          <ul className="newsletter-benefits" aria-label="What subscribers receive">
            <li>
              <Check size={16} strokeWidth={2.2} aria-hidden="true" />
              <span>Long-form essays &amp; personal reflections</span>
            </li>
            <li>
              <Check size={16} strokeWidth={2.2} aria-hidden="true" />
              <span>Early invitations to workshops &amp; sessions</span>
            </li>
            <li>
              <Check size={16} strokeWidth={2.2} aria-hidden="true" />
              <span>Curated learning toolkits &amp; research notes</span>
            </li>
          </ul>
        </div>

        <div className="nl-card">
          <div className="nl-card-head">
            <span className="nl-card-badge">
              <Feather size={14} strokeWidth={1.8} aria-hidden="true" />
              <span>Reader Dispatch</span>
            </span>
            <h3>Subscribe to the letter</h3>
            <p>Receive new writings and session announcements directly in your inbox.</p>
          </div>
          <NewsletterSubscribeForm />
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

export function Social({ site }: { site: Settings }) {
  const socials = [
    ["LinkedIn", site.linkedin],
    ["Instagram", site.instagram],
    ["Facebook", site.facebook],
    ["YouTube", site.youtube],
    ["More links", site.other_social],
  ];
  return (
    <div className="actions socials">
      {socials
        .filter(([, url]) => href(url))
        .map(([label, url]) => (
          <a key={label} className="text-link" href={href(url)} target="_blank" rel="noreferrer">
            {label}
          </a>
        ))}
    </div>
  );
}

export function Footer({ site }: { site: Settings }) {
  const whats = whatsapp(site.whatsapp, "Assalamualaikum Madiha, I would like to connect regarding a collaboration.");
  return (
    <footer className="footer tone-purple">
      <div className="shell">
        <div className="footer-grid">
          <div>
            <Brand title={site.site_title} />
            <p>Writing, conversations, and learning initiatives. Based in Karachi, Pakistan.</p>
            {site.email && <a href={"mailto:" + site.email}>{site.email}</a>}
            <Social site={site} />
          </div>
          <nav aria-label="Explore">
            <strong>Explore</strong>
            <Link prefetch={false} href="/reflections">Writings</Link>
            <Link prefetch={false} href="/sessions">Sessions</Link>
            <Link prefetch={false} href="/courses">Courses</Link>
            <Link prefetch={false} href="/publications">Publications</Link>
            {site.show_resources === "1" && <Link prefetch={false} href="/resources">Resources</Link>}
          </nav>
          <nav aria-label="About and contact">
            <strong>About &amp; contact</strong>
            <Link prefetch={false} href="/about">About</Link>
            <Link prefetch={false} href="/social-impact">Social impact</Link>
            {site.show_gallery === "1" && <Link prefetch={false} href="/gallery">Certificates</Link>}
            {site.show_speaking === "1" && <Link prefetch={false} href="/speaking">Speaking</Link>}
            <Link prefetch={false} href="/newsletter">Newsletter</Link>
            <Link prefetch={false} href="/contact">Contact</Link>
            {whats && <a href={whats} rel="noreferrer" target="_blank">WhatsApp</a>}
          </nav>
        </div>
        <div className="footer-end">
          <span>© {new Date().getUTCFullYear()} {site.site_title}</span>
          <Link prefetch={false} href="/privacy">Privacy policy</Link>
          <Link prefetch={false} href="/admin">Editor sign-in</Link>
          <a href="#top">Back to top</a>
        </div>
      </div>
    </footer>
  );
}
