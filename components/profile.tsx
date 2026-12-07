import Link from "next/link";
import { ChevronDown, Download, ExternalLink } from "lucide-react";
import type { Row } from "@/db";
import { collection } from "@/lib/content";
import { href, stars, text, type Settings } from "@/lib/domain";
import { impactCases, impactFigures } from "@/lib/impact-data";
import { coreCompetencies } from "@/lib/profile-data";
import { Breadcrumb, Copy, Photo, SectionHead } from "./editorial";
import { LineArt } from "./line-art";

function OrganizationLogo({ image, title }: { image: unknown; title: string }) {
  const logo = href(image);
  const mark = title.replace(/\(.*?\)/g, "").trim().split(/\s+/).slice(0, 3).map((word) => word[0]?.toUpperCase()).join("");
  return (
    <span className="organization-mark" aria-hidden="true">
      {logo ? <Photo src={logo} /> : mark}
    </span>
  );
}

function Organizations({ rows }: { rows: Row[] }) {
  return (
    <ul className="organization-roster">
      {rows.map((row) => (
        <li id={"organization-" + row.id} key={row.id}>
          <OrganizationLogo image={row.image} title={text(row, "title")} />
          <div>
            {href(row.url) ? (
              <a href={href(row.url)} rel="noreferrer" target="_blank">{row.title}<ExternalLink size={12} aria-hidden="true" /></a>
            ) : <strong>{row.title}</strong>}
            {(row.role || row.period) && <p>{[row.role, row.period].filter(Boolean).join(" · ")}</p>}
          </div>
        </li>
      ))}
    </ul>
  );
}

const roleLabels: Record<string, string> = {
  experience: "Professional experience",
  fellowship: "Fellowship & training",
  volunteering: "Community & volunteering",
};

function WorkEntry({ row }: { row: Row }) {
  const title = text(row, "title");
  const organization = text(row, "organization");
  const skills = text(row, "skills").split(/\r?\n/).filter(Boolean);
  return (
    <article className="work-entry" id={"role-" + row.id} data-reveal="">
      <div className="work-entry-head">
        <OrganizationLogo image={row.logo} title={organization || title} />
        <div>
          <p className="eyebrow">{organization || roleLabels[text(row, "kind")] || "Experience"}</p>
          <h3>{title}</h3>
          {row.date_label && <p className="meta">{row.date_label}</p>}
        </div>
      </div>
      {row.impact && <p className="work-result">{row.impact}</p>}
      {(row.body || row.image || row.location || skills.length > 0 || href(row.url)) && (
        <details className="disclosure">
          <summary>
            Role details<span className="sr"> for {title}</span>
            <ChevronDown size={18} aria-hidden="true" />
          </summary>
          <div className="disclosure-body">
            {row.location && <p className="meta">{row.location}</p>}
            <Copy source={row.body} />
            {!!skills.length && (
              <ul className="skill-list" aria-label="Skills developed">
                {skills.map((skill) => <li key={skill}>{skill}</li>)}
              </ul>
            )}
            {row.image && <div className="record-photo"><Photo src={row.image} alt={text(row, "alt")} /></div>}
            {href(row.url) && <a className="text-link" href={href(row.url)} target="_blank" rel="noreferrer">Organization website</a>}
          </div>
        </details>
      )}
    </article>
  );
}

export function Timeline({ rows, certificates = false }: { rows: Row[]; certificates?: boolean }) {
  return (
    <ol className="journey-timeline">
      {rows.map((row) => {
        const certificate = certificates && href(row.image);
        return (
          <li key={row.id} data-reveal="">
            {(row.date_label || row.category) && <p className="eyebrow">{row.date_label || row.category}</p>}
            <h3>{row.title}</h3>
            {row.issuer && <p className="meta">{row.issuer}</p>}
            {(row.body || row.signatory || href(row.url) || certificate) && (
              <details className="disclosure">
                <summary>Details<span className="sr"> for {row.title}</span><ChevronDown size={18} aria-hidden="true" /></summary>
                <div className="disclosure-body">
                  <Copy source={row.body} />
                  {row.signatory && <p className="meta">{row.signatory}</p>}
                  {href(row.url) && <a className="text-link" href={href(row.url)} target="_blank" rel="noreferrer">View source</a>}
                  {certificate && <div className="record-photo"><Photo src={certificate} alt={text(row, "alt") || text(row, "title")} /></div>}
                </div>
              </details>
            )}
          </li>
        );
      })}
    </ol>
  );
}

export function StoryVisual({ portrait, alt, priority = false }: { portrait: string; alt: string; priority?: boolean }) {
  return portrait ? (
    <figure className="story-visual"><Photo src={portrait} alt={alt} hero={priority} /></figure>
  ) : (
    <figure className="story-visual editorial-photo"><Photo src="/images/writing-workshop.webp" hero={priority} /></figure>
  );
}

export function BioLinks({ site }: { site: Settings }) {
  return (
    <div className="actions downloads">
      {href(site.professional_bio) && <a className="button outline" href={href(site.professional_bio)}><Download size={16} aria-hidden="true" /> Professional biography</a>}
      {href(site.media_kit) && <a className="button outline" href={href(site.media_kit)}><Download size={16} aria-hidden="true" /> Media kit</a>}
    </div>
  );
}

export async function About({ site }: { site: Settings }) {
  const gallery = site.show_gallery === "1";
  const [education, experience, organizations, awards, timeline, media, testimonials] = await Promise.all([
    collection("qualifications"),
    collection("professional_experiences"),
    collection("organizations"),
    collection("achievements"),
    collection("milestones"),
    collection("media_mentions"),
    site.show_testimonials === "1" ? collection("testimonials") : [],
  ]);
  const work = experience.filter((row) => row.kind !== "volunteering" && row.kind !== "fellowship");
  const volunteers = experience.filter((row) => row.kind === "volunteering");
  const fellowships = experience.filter((row) => row.kind === "fellowship");
  const name = site.author_name || site.site_title;
  return (
    <>
      <section className="story-head">
        <div className="shell">
          <Breadcrumb title="About" />
          <div className="story-grid">
            <div>
              <p className="eyebrow section-kicker">Writer &amp; facilitator</p>
              <h1>Meet <em>{name}.</em></h1>
              <Copy source={site.intro_body} />
              <div className="actions">
                <Link className="button" href="/reflections" prefetch={false}>Read my writing</Link>
                <Link className="text-link" href="/social-impact" prefetch={false}>Explore community projects</Link>
              </div>
            </div>
            <StoryVisual portrait={href(site.about_image) || href(site.hero_image)} alt={site.about_image_alt || site.hero_alt || name} priority />
          </div>
        </div>
      </section>
      <div className="shell section story-layout">
        <nav className="story-nav" aria-label="About sections">
          <a href="#background">Background &amp; perspective</a>
          {!!work.length && <a href="#experience">Professional experience</a>}
          {!!education.length && <a href="#education">Education</a>}
          {!!volunteers.length && <a href="#community">Volunteering</a>}
          {!!fellowships.length && <a href="#programs">Fellowships &amp; training</a>}
          {(awards.length > 0 || gallery) && <a href="#certificates">Achievements &amp; certificates</a>}
          {!!organizations.length && <a href="#organizations">Organizations &amp; programs</a>}
          {!!timeline.length && <a href="#timeline">Milestones</a>}
          <a href="#competencies">Skills &amp; interests</a>
          {!!media.length && <a href="#media">Media &amp; speaking</a>}
          {!!testimonials.length && <a href="#testimonials">Testimonials</a>}
        </nav>
        <div className="story-chapters">
          <section id="background">
            <h2>The work behind the words.</h2>
            <Copy source={site.background} />
            {site.intro_quote && <blockquote>{site.intro_quote}</blockquote>}
            {site.philosophy && <div className="about-reflection" id="philosophy"><h3>{site.intro_title}</h3><Copy source={site.philosophy} /></div>}
            {site.beyond && <Copy source={site.beyond} />}
            <BioLinks site={site} />
          </section>
          {!!work.length && (
            <section id="experience">
              <SectionHead title="Professional experience" />
              <div className="work-stack" id="work">{work.map((row) => <WorkEntry row={row} key={row.id} />)}</div>
            </section>
          )}
          {!!education.length && (
            <section id="education">
              <SectionHead title="Education" />
              <Timeline rows={education} />
            </section>
          )}
          {(volunteers.length > 0 || fellowships.length > 0) && (
            <div className="story-chapters" id="fellowships">
              {!!volunteers.length && (
                <section id="community">
                  <SectionHead title="Volunteering & community work" />
                  <div className="work-stack">{volunteers.map((row) => <WorkEntry row={row} key={row.id} />)}</div>
                </section>
              )}
              {!!fellowships.length && (
                <section id="programs">
                  <SectionHead title="Fellowships & training" />
                  <div className="work-stack">{fellowships.map((row) => <WorkEntry row={row} key={row.id} />)}</div>
                </section>
              )}
            </div>
          )}
          {(awards.length > 0 || gallery) && (
            <section id="certificates">
              <SectionHead title="Achievements & certificates" link={gallery ? { label: "Open certificate gallery", href: "/gallery" } : undefined} />
              {!!awards.length && <Timeline rows={awards} certificates={gallery} />}
            </section>
          )}
          {!!organizations.length && (
            <section id="organizations">
              <SectionHead title="Organizations & programs" />
              <Organizations rows={organizations} />
            </section>
          )}
          {!!timeline.length && (
            <section id="timeline">
              <SectionHead title="Milestones along the way" />
              <Timeline rows={timeline} />
            </section>
          )}
          <section id="competencies">
            <SectionHead title="Skills & interests" />
            <div className="competency-grid">
              {coreCompetencies.map(({ group, items }) => (
                <div className="competency-box" key={group}>
                  <h3>{group}</h3>
                  <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>
                </div>
              ))}
            </div>
          </section>
          {!!media.length && <section id="media"><SectionHead title="Media & speaking" /><Timeline rows={media} /></section>}
          {!!testimonials.length && (
            <section id="testimonials">
              <SectionHead title="From collaborators & mentees" />
              <div className="cards two-col">
                {testimonials.map((row) => (
                  <figure className="panel" key={row.id}>
                    {row.rating && <p className="stars" aria-label={row.rating + " out of 5 stars"}>{stars(Number(row.rating))}</p>}
                    <blockquote>{row.body}</blockquote>
                    <figcaption className="testimonial-byline">
                      {row.image && <Photo src={row.image} alt={text(row, "alt")} />}
                      <span><strong>{row.name}</strong><small>{[row.role, row.relationship].filter(Boolean).join(" · ")}</small></span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </>
  );
}

function ImpactNumbers({ values }: { values: { value: string; label: string; id?: string }[] }) {
  return (
    <ul className="impact-numbers">
      {values.map(({ value, label, id }) => (
        <li key={label} data-reveal="">
          <span className="sr">{value}</span>
          <strong aria-hidden="true" data-count={value}>{value}</strong>
          {id ? <a href={"#" + id}>{label}</a> : <span>{label}</span>}
        </li>
      ))}
    </ul>
  );
}

export function SocialImpact({ site }: { site: Settings }) {
  const statistics = site.statistics.split(/\r?\n/).flatMap((line) => {
    const [value, label] = line.split("|").map((part) => part.trim());
    return value && label ? [{ value, label, id: impactFigures.find((figure) => figure.label === label)?.id }] : [];
  });
  return (
    <>
      <section className="story-head impact-page-head">
        <div className="shell">
          <Breadcrumb title="Social Impact" />
          <div className="story-grid">
            <div>
              <p className="eyebrow section-kicker">Social impact</p>
              <h1>Learning, access, <em>and opportunity.</em></h1>
              <p className="lead">What I’ve contributed to through civic education, digital inclusion, research, and practical support for students.</p>
              <div className="actions"><a className="button" href="#impact-projects">Explore the initiatives</a></div>
            </div>
            <div className="story-visual geometry impact-visual" aria-hidden="true"><LineArt motif="contours" /></div>
          </div>
        </div>
      </section>
      {!!statistics.length && (
        <section className="impact-band section" aria-label="Documented reach">
          <div className="shell impact-layout">
            <div><p className="eyebrow section-kicker">Documented reach</p><h2>Impact in numbers.</h2></div>
            <ImpactNumbers values={statistics} />
          </div>
        </section>
      )}
      <section className="shell section" id="impact-projects">
        <SectionHead title="Community initiatives" />
        <div className="case-studies">
          {impactCases.map((entry) => (
            <article className="case-study" id={entry.id} key={entry.id} data-reveal="">
              <div className="case-identity">
                <p className="eyebrow">{entry.theme}</p>
                <h3>{entry.title}</h3>
                {entry.title !== entry.organization && <p>{entry.organization}</p>}
                {entry.period && <p className="meta">{entry.period}</p>}
              </div>
              <dl className="case-details">
                <div><dt>Objective</dt><dd>{entry.objective}</dd></div>
                <div><dt>My contribution</dt><dd>{entry.contribution}</dd></div>
                {entry.outcome && <div><dt>Documented outcome</dt><dd>{entry.outcome}</dd></div>}
              </dl>
            </article>
          ))}
        </div>
      </section>
      <section className="wash section">
        <div className="shell section-head">
          <h2>Work with me on a community initiative.</h2>
          <Link prefetch={false} className="button" href="/contact">Let’s connect</Link>
        </div>
      </section>
    </>
  );
}
