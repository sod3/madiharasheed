import Link from "next/link";
import { ArrowRight, HandHeart, Sprout, Sunrise } from "lucide-react";
import { absolute, courseCatalogue, list } from "@/lib/content";
import { defaults, href, text, type Settings } from "@/lib/domain";
import { impactCases } from "@/lib/impact-data";
import { groupSessions, sessionDate, sessionTime } from "@/lib/sessions";
import { Copy, JournalCard, Newsletter, Photo, Schema, SectionHead } from "./editorial";
import { HeroVideo } from "./hero-video";
import { FieldNotes } from "./field-notes";

const cover = "/images/writing-room-hero.webp";
const projects = impactCases.filter(({ id }) => id === "rights-baithak" || id === "digital-inclusion");
const roles = "Writer, Educator & Entrepreneur";
const values = [
  {
    title: "Faith",
    icon: Sunrise,
    description: "Faith gives me the courage to take the next step and the patience to trust what I cannot yet see.",
  },
  {
    title: "Growth",
    icon: Sprout,
    description: "I learn by being honest about what I get wrong, staying curious, and giving myself room to try again.",
  },
  {
    title: "Community",
    icon: HandHeart,
    description: "I believe in listening well, sharing what we know, and helping others find their first opportunity.",
  },
];

export async function Home({ site }: { site: Settings }) {
  const [articles, sessions, courses] = await Promise.all([
    list("articles"),
    list("sessions"),
    courseCatalogue(),
  ]);
  const name = site.author_name || site.site_title;
  const portrait = href(site.about_image);
  const heroImage = href(site.hero_image);
  const video = href(site.hero_video);
  const originalVideo = video === defaults.hero_video;
  const [feature, ...reading] = [...articles].sort((a, b) => Number(b.featured || 0) - Number(a.featured || 0)).slice(0, 3);
  const { upcoming, past } = groupSessions(sessions, sessionTime());
  const sessionPreview = (upcoming.length ? upcoming : past).slice(0, 2);
  const sessionAction = upcoming.length ? "Session details" : "Read the recap";

  return (
    <>
      <Schema value={{
        "@context": "https://schema.org",
        "@type": "Person",
        name,
        jobTitle: roles,
        url: absolute("/"),
        image: portrait ? absolute(portrait) : undefined,
        address: { "@type": "PostalAddress", addressLocality: "Karachi", addressCountry: "PK" },
        sameAs: [site.linkedin, site.instagram, site.facebook, site.youtube].map(href).filter((url) => url.startsWith("https://")),
      }} />

      <section className={video ? "home-hero home-hero-video tone-purple" : "home-hero"} aria-labelledby="home-title">
        <div className="home-cover">
          <div className="home-hero-copy">
            {site.hero_label && <p className="eyebrow section-kicker">{site.hero_label}</p>}
            <h1 id="home-title">
              <span>{site.hero_line_1}</span>{" "}
              <span>{site.hero_line_2}</span>{" "}
              <em>{site.hero_line_3}</em>
            </h1>
            <div className="hero-profile">
              <p className="hero-roles">{roles}</p>
              {site.hero_description && <p className="hero-description">{site.hero_description}</p>}
            </div>
            <div className="actions hero-actions">
              <Link className="button" href="/about" prefetch={false}>
                Discover My Journey <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link className="button outline" href="/reflections" prefetch={false}>Explore My Writings</Link>
            </div>
          </div>
          <div className="home-cover-frame">
            {video ? (
              <HeroVideo
                src={originalVideo ? "/videos/hero-writing-desktop-v3.mp4" : video}
                tabletSrc={originalVideo ? "/videos/hero-writing-tablet-v3.mp4" : undefined}
                mobileSrc={originalVideo ? "/videos/hero-writing-mobile-v3.mp4" : undefined}
                webmSrc={originalVideo ? "/videos/hero-writing-desktop-v3.webm" : undefined}
                tabletWebmSrc={originalVideo ? "/videos/hero-writing-tablet-v3.webm" : undefined}
                mobileWebmSrc={originalVideo ? "/videos/hero-writing-mobile-v3.webm" : undefined}
                poster={originalVideo ? "/images/hero-writing-poster.webp" : heroImage || cover}
                posterSrcSet={originalVideo ? "/images/hero-writing-poster-640.webp 640w, /images/hero-writing-poster.webp 960w" : undefined}
              />
            ) : heroImage || portrait ? (
              <figure className="home-cover-media"><Photo src={heroImage || portrait} alt={heroImage ? site.hero_alt : site.about_image_alt || name} hero /></figure>
            ) : (
              <Photo src={cover} srcSet="/images/writing-room-hero-640.webp 640w, /images/writing-room-hero-1080.webp 1080w, /images/writing-room-hero.webp 1402w" sizes="(max-width: 46rem) 100vw, (max-width: 100rem) 54vw, 54rem" alt="The pages of an open journal turn in violet light" hero />
            )}
          </div>
        </div>
      </section>

      <section className="section home-values" aria-labelledby="home-values-title">
        <div className="shell home-values-layout">
          <h2 className="heading-rule" id="home-values-title" data-reveal="">What I <em>Believe In</em></h2>
          <ul className="home-values-list" role="list">
            {values.map(({ title, icon: Icon, description }) => (
              <li key={title}>
                <Icon className="home-value-icon" size={30} strokeWidth={1.45} aria-hidden="true" />
                <h3>{title}</h3>
                <p>{description}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {site.intro_body.trim() && (
        <section className="section home-intro" aria-labelledby="home-intro-title">
          <div className="shell home-intro-layout">
            <h2 className="heading-rule" id="home-intro-title" data-reveal="">Behind the <em>writing.</em></h2>
            <div className="home-intro-copy">
              <Copy source={site.intro_body} firstBlock />
              <Link className="text-link" href="/about" prefetch={false}>
                Read my story <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      )}

      <section className="shell section home-journal" aria-labelledby="home-journal-title">
        <SectionHead id="home-journal-title" title={<>From the <em>journal</em></>} link={{ label: "Browse all writing", href: "/reflections" }} />
        <div className={feature ? "home-journal-layout" : undefined}>
          {feature && <div className="home-feature"><JournalCard row={feature} featured /></div>}
          {reading.length ? (
            <aside className="journal-index" aria-label="More writing">
              <p className="eyebrow journal-index-label">More writing</p>
              {reading.map((row) => <JournalCard row={row} compact key={row.id} />)}
            </aside>
          ) : <FieldNotes />}
        </div>
      </section>

      <section className="section home-sessions tone-purple" aria-labelledby="home-sessions-title">
        <div className="shell home-sessions-layout">
          <div>
            <p className="eyebrow section-kicker">Sessions &amp; workshops</p>
            <h2 id="home-sessions-title" data-reveal="">Learning in <em>conversation.</em></h2>
            <p className="lead">Workshops, talks, and discussions on learning, leadership, and access to opportunity.</p>
            <div className="actions"><Link className="button" href="/sessions" prefetch={false}>Explore the sessions</Link></div>
          </div>
          <div className="session-preview">
            <p className="eyebrow">{upcoming.length ? "Upcoming sessions" : "From past sessions"}</p>
            {sessionPreview.length ? sessionPreview.map((session) => {
              const start = sessionDate(session.starts_at);
              const path = "/sessions/" + session.slug;
              return (
                <article key={session.id}>
                  <h3><Link href={path} prefetch={false}>{session.title}</Link></h3>
                  <p className="session-date">{start ? <time dateTime={text(session, "starts_at")}>{start}</time> : session.date_label}</p>
                  <Link className="text-link" href={path} prefetch={false} aria-label={sessionAction + " for " + session.title}>
                    {sessionAction}
                  </Link>
                </article>
              );
            }) : <p className="lead">New dates and session recaps will appear here.</p>}
          </div>
        </div>
      </section>

      <section className="shell section home-courses" aria-labelledby="home-courses-title">
        <div className="home-courses-copy">
          <p className="eyebrow section-kicker">Courses</p>
          <h2 id="home-courses-title" data-reveal="">Make time <em>to learn.</em></h2>
          <p className="lead">Guided learning in career readiness, leadership, and capability building.</p>
          {courses.length ? (
            <ul className="home-course-list">
              {courses.slice(0, 3).map((course) => (
                <li key={course.id}>
                  <Link href={"/courses/" + course.slug} prefetch={false}>{course.title}</Link>
                  {[course.format, course.availability].some(Boolean) && <p className="meta">{[course.format, course.availability].filter(Boolean).join(" · ")}</p>}
                </li>
              ))}
            </ul>
          ) : <p className="course-status">Course details and dates will appear here when registration opens.</p>}
          <Link className="button outline" href="/courses" prefetch={false}>Explore courses</Link>
        </div>
        <figure className="home-courses-image editorial-photo"><Photo src="/images/writing-desk.webp" /></figure>
      </section>

      <section className="section home-impact" aria-labelledby="home-impact-title">
        <div className="shell home-impact-layout">
          <div>
            <p className="eyebrow section-kicker">Selected work</p>
            <h2 id="home-impact-title" data-reveal="">Learning in <em>the community.</em></h2>
            <Link className="text-link" href="/social-impact" prefetch={false}>Explore community projects</Link>
          </div>
          <div className="home-projects">
            {projects.map(({ id, title, theme, objective }) => (
              <article key={id}>
                <p className="eyebrow">{theme}</p>
                <h3><Link href={"/social-impact#" + id} prefetch={false}>{title}</Link></h3>
                <p>{objective}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {site.intro_quote && (
        <figure className="reading section home-philosophy">
          <p className="eyebrow">A note on growth</p>
          <blockquote data-reveal="">“{site.intro_quote}”</blockquote>
          <figcaption>{name} <Link className="text-link" href="/about#philosophy" prefetch={false}>About the author</Link></figcaption>
        </figure>
      )}

      <Newsletter site={site} />

      <section className="shell section home-contact" aria-labelledby="home-contact-title">
        <div>
          <h2 className="heading-rule" id="home-contact-title" data-reveal="">Let’s work <em>together.</em></h2>
          <p className="lead">Get in touch about workshops, speaking, writing, or research collaborations.</p>
        </div>
        <Link className="button" href="/contact" prefetch={false}>Contact {name.split(/\s+/)[0]}</Link>
      </section>
    </>
  );
}
