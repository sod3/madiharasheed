import Link from "next/link";
import { ArrowDown, ArrowRight, CalendarDays } from "lucide-react";
import type { Row } from "@/db";
import { list } from "@/lib/content";
import { href, isWorkshop, text, type Settings } from "@/lib/domain";
import { groupSessions, sessionDate, sessionInquiry, sessionPhase, sessionTime } from "@/lib/sessions";
import { Breadcrumb, Copy, CourseEntry, Heading, Newsletter, Photo } from "./editorial";

function SessionDate({ row }: { row: Row }) {
  const start = sessionDate(row.starts_at);
  if (start) return <time dateTime={text(row, "starts_at")}>{start}</time>;
  return <>{row.date_label}</>;
}

function RegisterLink({ row, className }: { row: Row; className: string }) {
  const registration = href(row.registration_url);
  return registration ? (
    <a className={className} href={registration}>Register</a>
  ) : (
    <a className={className} href={sessionInquiry(text(row, "title"))}>Ask about registration</a>
  );
}

function SessionEntry({ row, phase }: { row: Row; phase: ReturnType<typeof sessionPhase> }) {
  const path = "/sessions/" + row.slug;
  const image = href(row.image);
  const past = phase === "past";
  const action = past ? "Read the recap" : "Session details";
  const registrationStatus = row.registration === "Open" ? "Registration open"
    : row.registration === "Closed" ? "Registration closed"
    : row.registration === "Coming soon" ? "Registration coming soon"
    : "";

  return (
    <article className="session-entry">
      <div className="session-entry-meta">
        {phase === "in progress" && <p className="session-entry-phase">In progress</p>}
        <p className="eyebrow">{[row.kind || "Session", row.format].filter(Boolean).join(" · ")}</p>
        {(row.starts_at || row.date_label) && <p className="session-date"><SessionDate row={row} /></p>}
        {!past && registrationStatus && <p className="meta">{registrationStatus}</p>}
      </div>
      <div className="session-entry-main">
        <div className="session-entry-copy">
          <h3><Link href={path}>{row.title}</Link></h3>
          {row.summary && <p className="session-summary">{row.summary}</p>}
          {row.organizer && <p className="session-entry-organizer">{row.organizer}</p>}
          <div className="actions session-entry-actions">
            <Link href={path} className="text-link learning-entry-link" aria-label={action + " for " + row.title}>
              {action} <ArrowRight size={16} aria-hidden="true" />
            </Link>
            {!past && row.registration === "Open" && <RegisterLink row={row} className="button small outline" />}
          </div>
        </div>
        {image && <figure className="session-entry-photo"><Photo src={image} alt={text(row, "alt")} /></figure>}
      </div>
    </article>
  );
}

export async function SessionsPage({ site }: { site: Settings }) {
  const [sessions, courses] = await Promise.all([list("sessions"), list("courses")]);
  const stamp = sessionTime();
  const { upcoming, past } = groupSessions(sessions, stamp);
  const workshops = courses.filter(isWorkshop);
  const upcomingLink = { hash: "#upcoming", label: "Upcoming sessions" };
  const pastLink = { hash: "#past", label: "Past sessions" };
  const sessionLinks = !upcoming.length && past.length ? [pastLink, upcomingLink] : [upcomingLink, pastLink];

  return (
    <>
      <Heading
        title="Sessions"
        description="Workshops, talks, and interactive discussions on learning, leadership, and access to opportunity."
        className="learning-heading sessions-heading tone-purple"
        image="/images/writing-workshop.webp"
        imageAlt="Open books and tea on a sunlit table"
      >
        <div className="actions learning-heading-actions">
          {sessionLinks.map(({ hash, label }, index) => (
            <a key={hash} href={hash} className={index === 0 ? "button" : "text-link"}>
              {label}{index === 0 && <ArrowDown size={16} aria-hidden="true" />}
            </a>
          ))}
        </div>
      </Heading>
      {upcoming.length ? (
        <section className="shell section learning-archive-grid upcoming-sessions" id="upcoming" aria-labelledby="upcoming-title">
          <h2 className="heading-rule" id="upcoming-title" data-reveal="">Upcoming sessions</h2>
          <div className="learning-entries">
            {upcoming.map((row) => <SessionEntry row={row} key={row.id} phase={sessionPhase(row, stamp)} />)}
          </div>
        </section>
      ) : (
        <section className="shell upcoming-sessions-note" id="upcoming" aria-labelledby="upcoming-title">
          <CalendarDays size={21} strokeWidth={1.6} aria-hidden="true" />
          <h2 id="upcoming-title" data-reveal="">Upcoming sessions</h2>
          <p>New dates will be announced here. Get in touch about future dates or to arrange a workshop for your group.</p>
          <a className="text-link learning-entry-link" href={sessionInquiry("Upcoming sessions")}>Ask about a session <ArrowRight size={16} aria-hidden="true" /></a>
        </section>
      )}
      <section className="wash section session-archive" id="past" aria-labelledby="past-title">
        <div className="shell learning-archive-grid">
          <h2 className="heading-rule" id="past-title" data-reveal="">Past sessions</h2>
          {past.length ? (
            <div className="learning-entries">
              {past.map((row) => <SessionEntry row={row} key={row.id} phase="past" />)}
            </div>
          ) : <p className="learning-empty-note">Materials and recaps will appear here after sessions take place.</p>}
        </div>
      </section>
      {!!workshops.length && (
        <section className="shell section learning-archive-grid session-workshops" aria-labelledby="session-workshops-title">
          <h2 className="heading-rule" id="session-workshops-title" data-reveal="">Workshops with a curriculum</h2>
          <div className="learning-entries">{workshops.map((row) => <CourseEntry key={row.id} row={row} />)}</div>
        </section>
      )}
      <Newsletter site={site} />
    </>
  );
}

export function SessionDetail({ row, preview }: { row: Row; preview: boolean }) {
  const phase = sessionPhase(row, sessionTime());
  const past = phase === "past";
  const end = sessionDate(row.ends_at);
  const image = href(row.image);
  const reference = href(row.reference_url);
  const details = [
    { label: "Host or partner", value: row.organizer },
    { label: "Format", value: row.format },
    { label: "Venue", value: row.venue },
    { label: "Who it’s for", value: row.audience },
    { label: "Ends", value: end && <time dateTime={text(row, "ends_at")}>{end}</time> },
  ].filter(({ value }) => value);

  return (
    <>
      <section className="page-heading session-detail-heading">
        <div className="shell">
          <Breadcrumb title={text(row, "title")} parent={{ label: "Sessions", path: "/sessions" }} />
          <div className={image ? "detail-grid" : "session-detail-head"}>
            <div>
              <p className="eyebrow">
                {row.kind || "Session"} · {past ? "Past session" : phase === "in progress" ? "In progress" : "Upcoming"}
                {preview && <span className="badge">Editor preview</span>}
              </p>
              <h1>{row.title}</h1>
              {row.summary && <p className="lead">{row.summary}</p>}
              {(row.starts_at || row.date_label) && <p className="session-date"><CalendarDays size={18} aria-hidden="true" /><SessionDate row={row} /></p>}
            </div>
            {image && <div className="detail-photo"><Photo src={image} alt={text(row, "alt")} hero /></div>}
          </div>
        </div>
      </section>
      <div className="shell section session-detail-layout">
        <div className="stack session-detail-body">
          {row.body && <section><h2>{past ? "Session recap" : "About the session"}</h2><Copy source={row.body} /></section>}
        </div>
        {(!past || details.length > 0) && (
          <aside className="session-detail-side">
            {!past && (
              <section className="registration" aria-labelledby="session-registration-title">
                <h2 id="session-registration-title">Registration</h2>
                {preview ? (
                  <p>Visitors can register on the public page when registration opens.</p>
                ) : row.registration === "Open" ? (
                  <RegisterLink row={row} className="button" />
                ) : (
                  <>
                    <p>{row.registration === "Closed" ? "Registration is closed for this session." : "Registration has not opened yet."}</p>
                    <Link className="text-link" href={sessionInquiry(text(row, "title"))}>Ask about this session</Link>
                  </>
                )}
              </section>
            )}
            {!!details.length && (
              <section className="session-information">
                <h2>Session details</h2>
                <dl className="session-facts">
                  {details.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
                </dl>
              </section>
            )}
          </aside>
        )}
        <div className="actions session-detail-links">
          {reference && <a className="text-link" href={reference}>{row.id < 0 ? "Read about the project" : "Related materials"}</a>}
          <Link className="text-link" href="/sessions">All sessions</Link>
        </div>
      </div>
    </>
  );
}
