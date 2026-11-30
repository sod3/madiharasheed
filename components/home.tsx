import Link from "next/link";
import { absolute, courseCatalogue, list } from "@/lib/content";
import { defaults, href, type Settings } from "@/lib/domain";
import { groupSessions, sessionDate } from "@/lib/sessions";
import { CourseCard, JournalCard, Newsletter, Schema, SectionHead } from "./editorial";
import { HeroVideo } from "./hero-video";
import { StoryVisual } from "./profile";
import { ReadingShelf } from "./reading-shelf";

export async function Home({ site }: { site: Settings }) {
  const [articles, sessions, learning] = await Promise.all([
    list("articles"),
    list("sessions"),
    courseCatalogue(),
  ]);
  const name = site.author_name || site.site_title;
  const portrait = href(site.about_image);
  const video = href(site.hero_video) || defaults.hero_video;
  const [feature, ...reading] = [...articles].sort((a, b) => Number(b.featured || 0) - Number(a.featured || 0)).slice(0, 3);
  const { upcoming, past } = groupSessions(sessions, Date.now());
  const session = upcoming[0] ?? past[0];
  const courses = learning.slice(0, 3);

  return (
    <>
      <Schema value={{
        "@context": "https://schema.org",
        "@type": "Person",
        name,
        jobTitle: "Writer and facilitator",
        url: absolute("/"),
        image: portrait ? absolute(portrait) : undefined,
        address: { "@type": "PostalAddress", addressLocality: "Karachi", addressCountry: "PK" },
        sameAs: [site.linkedin, site.instagram, site.facebook, site.youtube].map(href).filter((url) => url.startsWith("https://")),
      }} />

      <section className="home-hero" aria-labelledby="home-title">
        <div className="shell home-cover">
          <div className="home-hero-copy">
            <p className="eyebrow section-kicker">{site.hero_label}</p>
            <h1 id="home-title">
              <span>{site.hero_line_1}</span>{" "}
              <span>{site.hero_line_2} <em>{site.hero_line_3}</em></span>
            </h1>
            <p className="hero-description">{site.hero_description}</p>
            <div className="actions hero-actions">
              <Link className="button" href="/reflections" prefetch={false}>Read the writing</Link>
              <Link className="button outline" href="/sessions" prefetch={false}>Explore sessions</Link>
            </div>
          </div>
        </div>
        <HeroVideo src={video} poster={video === defaults.hero_video ? "/images/hero-writing-poster.webp" : undefined} />
      </section>

      <section className="shell section home-journal">
        <SectionHead
          title="From the journal"
          link={{ label: "Explore all writing", href: "/reflections" }}
        />
        {feature ? (
          <>
            <div className="journal-feature home-feature" data-reveal=""><JournalCard row={feature} /></div>
            {!!reading.length && <div className="cards two-col">{reading.map((row) => <JournalCard row={row} key={row.id} />)}</div>}
          </>
        ) : <ReadingShelf site={site} />}
      </section>

      <section className="wash section home-sessions">
        <div className="shell home-sessions-layout">
          <div data-reveal="">
            <p className="eyebrow section-kicker">Sessions</p>
            <h2>Learning in <em>conversation.</em></h2>
            <p className="lead">Workshops, talks, and discussions that make room for people to learn from one another.</p>
            <Link className="button" href="/sessions" prefetch={false}>Find a session</Link>
          </div>
          {session && (
            <article className="session-spotlight" data-reveal="">
              <p className="eyebrow">{upcoming.length ? "On the calendar" : "From past sessions"}</p>
              <h3><Link href={"/sessions/" + session.slug} prefetch={false}>{session.title}</Link></h3>
              <p className="session-date">{sessionDate(session.starts_at) || session.date_label}</p>
              <p className="session-summary">{session.summary}</p>
              <Link className="text-link" href={"/sessions/" + session.slug} prefetch={false}>
                {upcoming.length ? "Session details" : "Read the recap"}
              </Link>
            </article>
          )}
        </div>
      </section>

      <section className="shell section home-courses">
        <SectionHead
          title="Courses"
          description="Guided learning in career readiness, leadership, and capability building."
          link={{ label: "Explore courses", href: "/courses" }}
        />
        {!!courses.length && <div className="cards">{courses.map((row) => <CourseCard key={row.id} row={row} />)}</div>}
      </section>

      <section className="shell section home-author">
        <StoryVisual portrait={portrait} alt={site.about_image_alt || name} />
        <div data-reveal="">
          <p className="eyebrow section-kicker">About the author</p>
          <h2>Meet {name}.</h2>
          <p className="lead">{site.intro_body.split(/\r?\n\s*\r?\n/)[0]}</p>
          <div className="actions">
            <Link className="button outline" href="/about" prefetch={false}>Read my story</Link>
            <Link className="text-link" href="/social-impact" prefetch={false}>Explore community projects</Link>
          </div>
        </div>
      </section>
      <Newsletter site={site} />
    </>
  );
}
