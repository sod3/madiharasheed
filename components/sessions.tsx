import Link from "next/link";
import { CalendarDays } from "lucide-react";
import type { Row } from "@/db";
import { list } from "@/lib/content";
import { href, isWorkshop, text, type Settings } from "@/lib/domain";
import { groupSessions, sessionDate, sessionInquiry, sessionPhase, sessionTime } from "@/lib/sessions";
import { Breadcrumb, Copy, CourseCard, Heading, Newsletter, Photo, SectionHead } from "./editorial";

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
    <Link className={className} href={sessionInquiry(text(row, "title"))}>Ask about registration</Link>
  );
}

function SessionCard({ row, past = false }: { row: Row; past?: boolean }) {
  const path = "/sessions/" + row.slug;
  const image = href(row.image);
  const action = past ? "Read the recap" : "Session details";
  return (
    <article className="session-card" data-reveal="">
      <div>
        <p className="eyebrow">{[row.kind || "Session", row.format].filter(Boolean).join(" · ")}</p>
        {(row.starts_at || row.date_label) && <p className="session-date"><CalendarDays size={17} aria-hidden="true" /><SessionDate row={row} /></p>}
      </div>
      <div className="session-card-copy">
        <h3><Link href={path} prefetch={false}>{row.title}</Link></h3>
        {row.summary && <p className="session-summary">{row.summary}</p>}
        {image && <figure className="session-card-photo"><Photo src={image} alt={text(row, "alt")} /></figure>}
      </div>
      <div className="actions session-card-actions">
        <Link href={path} className="text-link" prefetch={false} aria-label={action + " for " + row.title}>
          {action}
        </Link>
        {!past && row.registration === "Open" && <RegisterLink row={row} className="button small outline" />}
      </div>
    </article>
  );
}

export async function SessionsPage({ site }: { site: Settings }) {
  const [sessions, courses] = await Promise.all([list("sessions"), list("courses")]);
  const { upcoming, past } = groupSessions(sessions, sessionTime());
  const workshops = courses.filter(isWorkshop);

  return (
    <>
      <Heading title="Sessions" description="Workshops, talks, and interactive discussions on learning, leadership, and access to opportunity." className="sessions-heading tone-purple">
        <div className="actions downloads">
          <a href="#upcoming" className="button">Upcoming sessions</a>
          <a href="#past" className="button outline">Past sessions</a>
        </div>
      </Heading>
      <section className="shell section upcoming-sessions" id="upcoming" aria-labelledby="upcoming-title">
        <div className="section-head"><h2 id="upcoming-title">Upcoming sessions</h2></div>
        {upcoming.length ? (
          <div className="session-list">{upcoming.map((row) => <SessionCard row={row} key={row.id} />)}</div>
        ) : (
          <div className="session-notice">
            <div>
              <h3>New dates will be announced here.</h3>
              <p>Get in touch about future dates or to arrange a workshop for your group.</p>
            </div>
            <Link className="button outline" href={sessionInquiry("Upcoming sessions")} prefetch={false}>Ask about a session</Link>
          </div>
        )}
      </section>
      <section className="wash section session-archive" id="past" aria-labelledby="past-title">
        <div className="shell">
          <div className="section-head"><h2 id="past-title">Past sessions</h2></div>
          {past.length ? (
            <div className="session-list">{past.map((row) => <SessionCard row={row} key={row.id} past />)}</div>
          ) : <p className="lead">Materials and recaps will appear here after sessions take place.</p>}
        </div>
      </section>
      {!!workshops.length && (
        <section className="shell section">
          <SectionHead title="Workshops with a curriculum" />
          <div className="course-catalogue">{workshops.map((row) => <CourseCard key={row.id} row={row} />)}</div>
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
                  <p>Registration is available on the public page when open.</p>
                ) : row.registration === "Open" ? (
                  <RegisterLink row={row} className="button" />
                ) : (
                  <>
                    <p>{row.registration === "Closed" ? "Registration is closed for this session." : "Registration has not opened yet."}</p>
                    <Link className="text-link" href={sessionInquiry(text(row, "title"))} prefetch={false}>Ask about this session</Link>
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
          <Link className="text-link" href="/sessions" prefetch={false}>All sessions</Link>
        </div>
      </div>
    </>
  );
}
