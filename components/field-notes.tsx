import Link from "next/link";
import { impactCases } from "@/lib/impact-data";

const projects = impactCases.filter(({ id }) => id === "impact-research" || id === "education-outreach");

export function FieldNotes() {
  return (
    <aside className="journal-index" aria-label="Field notes">
      <p className="eyebrow journal-index-label">From the field</p>
      {projects.map(({ id, title, objective }) => (
        <article key={id} data-reveal="">
          <h3><Link href={"/social-impact#" + id} prefetch={false}>{title}</Link></h3>
          <p>{objective}</p>
        </article>
      ))}
    </aside>
  );
}
