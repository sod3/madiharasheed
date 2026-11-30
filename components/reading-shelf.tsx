import Link from "next/link";
import { impactCases } from "@/lib/impact-data";
import type { Settings } from "@/lib/domain";
import { Photo } from "./editorial";

const projects = impactCases.filter(({ id }) => id === "impact-research" || id === "digital-inclusion");

export function ReadingShelf({ site }: { site: Settings }) {
  const excerpt = site.philosophy.split(/\r?\n\s*\r?\n/)[0];

  return (
    <div className="reading-shelf">
      <article className="field-note-feature" data-reveal="">
        <div className="field-note-photo"><Photo src="/images/notes.webp" /></div>
        <div className="field-note-copy">
          <p className="eyebrow">Personal reflection</p>
          <h3><Link href="/about#philosophy" prefetch={false}>{site.intro_title}</Link></h3>
          <p>{excerpt}</p>
          <Link className="text-link" href="/about#philosophy" prefetch={false}>Read the reflection</Link>
        </div>
      </article>
      <div className="field-note-list">
        {projects.map(({ id, theme, title, objective }) => (
          <article key={id} data-reveal="">
            <p className="eyebrow">{theme}</p>
            <h3><Link href={"/social-impact#" + id} prefetch={false}>{title}</Link></h3>
            <p>{objective}</p>
            <Link className="text-link" href={"/social-impact#" + id} prefetch={false} aria-label={"Read the field note about " + title}>
              Read the field note
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}
