import Link from "next/link";
import { ChevronDown, Download, ExternalLink } from "lucide-react";
import type { Row } from "@/db";
import { aboutStorySource } from "@/lib/about-story";
import { collection } from "@/lib/content";
import { defaults, href, stars, text, type Settings } from "@/lib/domain";
import { impactCases, impactFigures } from "@/lib/impact-data";
import { coreCompetencies } from "@/lib/profile-data";
import { JourneyChapter } from "./about-journey";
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
    <article className="work-entry" id={"role-" + row.id}>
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
          <li key={row.id}>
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

function AboutRecordGroup({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <details className="about-record-group">
      <summary>{title}<ChevronDown size={20} aria-hidden="true" /></summary>
      <div className="about-record-body" id={id}>{children}</div>
    </details>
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
  const philosophyQuote = site.about_philosophy_quote.trim();
  const additionalBackground = (["intro_body", "background", "beyond"] as const)
    .filter((key) => site[key].trim() !== defaults[key])
    .map((key) => site[key].trim())
    .filter(Boolean)
    .join("\n\n");

  return (
    <>
      <section className="story-head about-cover" id="about-me" aria-labelledby="about-me-title">
        <div className="shell">
          <Breadcrumb title="About" />
          <div className="story-grid">
            <div id="background">
              <h1 id="about-me-title">About <em>Me</em></h1>
              <Copy source={site.about_story} />
            </div>
            <StoryVisual portrait={href(site.about_image) || href(site.hero_image)} alt={site.about_image_alt || site.hero_alt || name} priority />
          </div>
        </div>
      </section>
      <div className="shell section story-layout">
        <nav className="story-nav" aria-label="About sections">
          <a href="#about-me">About Me</a>
          <a href="#student-journey">My Journey as a Student</a>
          <a href="#entrepreneurial-journey">My Entrepreneurial Journey</a>
          <a href="#philosophy">My Philosophy</a>
          <a className="about-records-link" href="#experience-and-achievements">Experience &amp; achievements</a>
        </nav>
        <div className="story-chapters">
          <JourneyChapter
            id="student-journey"
            title={<>My Journey as a <em>Student</em></>}
            source={aboutStorySource("about_student_journey", site.about_student_journey)}
            photo={{ src: "/images/notes.webp", alt: "Handwritten pages and a fountain pen in dappled light" }}
            author={name}
          />
          <JourneyChapter
            id="entrepreneurial-journey"
            title={<>My <em>Entrepreneurial Journey</em></>}
            source={aboutStorySource("about_entrepreneurial_journey", site.about_entrepreneurial_journey)}
            photo={{ src: "/images/writing-room-hero.webp", alt: "An open book with pages lifting beside a fountain pen" }}
            author={name}
          />
          <section className="about-chapter about-philosophy" id="philosophy" aria-labelledby="about-philosophy-title">
            <div className="philosophy-spread">
              <div className="philosophy-copy">
                <h2 className="heading-rule" id="about-philosophy-title" data-reveal="">My <em>Philosophy</em></h2>
                <Copy source={aboutStorySource("about_philosophy", site.about_philosophy)} />
              </div>
              {philosophyQuote && (
                <figure className="philosophy-quote">
                  <blockquote>“{philosophyQuote}”</blockquote>
                  <figcaption>{name}</figcaption>
                </figure>
              )}
            </div>
            <div className="actions philosophy-actions">
              <Link className="button" href="/reflections">Read my writing</Link>
              <Link className="text-link" href="/social-impact">Explore community projects</Link>
            </div>
          </section>
        </div>
      </div>

      <section className="section about-records" id="experience-and-achievements" aria-labelledby="about-records-title">
        <div className="shell about-records-layout">
          <div>
            <h2 className="heading-rule" id="about-records-title" data-reveal="">Experience &amp; <em>achievements</em></h2>
            {gallery && (
              <Link className="text-link" id={awards.length ? undefined : "certificates"} href="/gallery" prefetch={false}>
                Open certificate gallery
              </Link>
            )}
            <BioLinks site={site} />
          </div>
          <div className="about-records-list">
            {!!work.length && (
              <AboutRecordGroup id="experience" title="Professional experience">
                <div className="work-stack" id="work">
                  {work.map((row) => <WorkEntry row={row} key={row.id} />)}
                </div>
              </AboutRecordGroup>
            )}
            {!!awards.length && (
              <AboutRecordGroup id="certificates" title="Achievements & certificates">
                <Timeline rows={awards} certificates={gallery} />
              </AboutRecordGroup>
            )}
            {!!education.length && (
              <AboutRecordGroup id="education" title="Education">
                <Timeline rows={education} />
              </AboutRecordGroup>
            )}
            {(volunteers.length > 0 || fellowships.length > 0) && (
              <div id="fellowships">
                {!!volunteers.length && (
                  <AboutRecordGroup id="community" title="Volunteering & community work">
                    <div className="work-stack">
                      {volunteers.map((row) => <WorkEntry row={row} key={row.id} />)}
                    </div>
                  </AboutRecordGroup>
                )}
                {!!fellowships.length && (
                  <AboutRecordGroup id="programs" title="Fellowships & training">
                    <div className="work-stack">
                      {fellowships.map((row) => <WorkEntry row={row} key={row.id} />)}
                    </div>
                  </AboutRecordGroup>
                )}
              </div>
            )}
            {!!organizations.length && (
              <AboutRecordGroup id="organizations" title="Organizations & programs">
                <Organizations rows={organizations} />
              </AboutRecordGroup>
            )}
            {!!timeline.length && (
              <AboutRecordGroup id="timeline" title="Milestones along the way">
                <Timeline rows={timeline} />
              </AboutRecordGroup>
            )}
            <AboutRecordGroup id="competencies" title="Skills & interests">
              <div className="competency-grid">
                {coreCompetencies.map(({ group, items }) => (
                  <div className="competency-box" key={group}>
                    <h3>{group}</h3>
                    <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>
                  </div>
                ))}
              </div>
            </AboutRecordGroup>
            {!!media.length && (
              <AboutRecordGroup id="media" title="Media & speaking">
                <Timeline rows={media} />
              </AboutRecordGroup>
            )}
            {!!testimonials.length && (
              <AboutRecordGroup id="testimonials" title="From collaborators & mentees">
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
              </AboutRecordGroup>
            )}
            {additionalBackground && (
              <AboutRecordGroup id="additional-background" title="Additional background">
                <Copy source={additionalBackground} />
              </AboutRecordGroup>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

function ImpactNumbers({ values }: { values: { value: string; label: string; id?: string }[] }) {
  return (
    <ul className="impact-numbers">
      {values.map(({ value, label, id }) => (
        <li key={label}>
          <span className="sr">{value}</span>
          <strong aria-hidden="true">{value}</strong>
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
            <div><p className="eyebrow section-kicker">Documented reach</p><h2 data-reveal="">Impact in numbers.</h2></div>
            <ImpactNumbers values={statistics} />
          </div>
        </section>
      )}
      <section className="shell section" id="impact-projects">
        <SectionHead title="Community initiatives" />
        <div className="case-studies">
          {impactCases.map((entry) => (
            <article className="case-study" id={entry.id} key={entry.id}>
              <div className="case-identity">
                <p className="eyebrow">{entry.theme}</p>
                <h3>{entry.title}</h3>
                {entry.title !== entry.organization && <p>{entry.organization}</p>}
                {entry.period && <p className="meta">{entry.period}</p>}
              </div>
              <dl className="case-details">
                <div><dt>Objective</dt><dd>{entry.objective}</dd></div>
                <div><dt>My contribution</dt><dd>{entry.contribution}</dd></div>
                {entry.outcome && <div><dt>Outcome</dt><dd>{entry.outcome}</dd></div>}
              </dl>
            </article>
          ))}
        </div>
      </section>
      <section className="wash section">
        <div className="shell section-head">
          <h2 className="heading-rule" data-reveal="">Work with me on a community initiative.</h2>
          <Link className="button" href="/contact">Let’s connect</Link>
        </div>
      </section>
    </>
  );
}
