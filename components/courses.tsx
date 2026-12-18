import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";
import type { Row } from "@/db";
import { categories, courseStates, openCourse, type Settings } from "@/lib/domain";
import { CourseEntry, Filters, Heading, Newsletter } from "./editorial";

const courseInquiry = "/contact?" + new URLSearchParams({
  category: "Course or workshop registration",
  subject: "Future courses",
});

function registrationGroup(row: Row) {
  if (openCourse(row)) return "open";
  if (!row.demo && row.availability === "Coming soon") return "awaiting";
  if (!row.demo && row.availability === "Registration closed") return "closed";
  return "other";
}

const registrationGroups = [
  { id: "open", title: "Open for registration" },
  { id: "awaiting", title: "Awaiting registration" },
  { id: "closed", title: "Registration closed" },
  { id: "other", title: "Other courses" },
];

export function CoursesCatalogue({ allItems, filtered, site, keyword, category, availability }: {
  allItems: Row[];
  filtered: Row[];
  site: Settings;
  keyword: string;
  category: string;
  availability: string;
}) {
  const featured = keyword || category || availability ? [] : filtered.filter((row) => row.featured).slice(0, 2);
  const featuredIds = new Set(featured.map((row) => row.id));
  const courses = [...featured, ...filtered.filter((row) => !featuredIds.has(row.id))];

  return (
    <>
      <Heading
        title="Courses"
        description="Guided learning in career readiness, leadership development, entrepreneurship, and capability building."
        className="learning-heading courses-heading"
        image="/images/writing-desk.webp"
        imageAlt="Hands turning the page of a notebook"
      >
        {allItems.length ? (
          <a className="text-link learning-heading-link" href="#course-catalogue">Browse courses <ArrowDown size={16} aria-hidden="true" /></a>
        ) : (
          <section className="course-registration-note" aria-labelledby="course-registration-title">
            <h2 id="course-registration-title">Course registration is closed</h2>
            <p>Course details and schedules will appear here when registration opens.</p>
            <div className="actions">
              <Link className="button" href="/sessions">Explore sessions <ArrowRight size={16} aria-hidden="true" /></Link>
              <a className="text-link" href={courseInquiry}>Ask about courses</a>
            </div>
          </section>
        )}
      </Heading>

      {!!allItems.length && (
        <section className="shell section course-archive" id="course-catalogue" aria-labelledby="course-catalogue-title">
          <h2 className="heading-rule" id="course-catalogue-title" data-reveal="">Course catalogue</h2>
          <Filters
            path="/courses"
            query={keyword}
            category={category}
            options={categories(allItems)}
            availability={availability}
            states={allItems.some((row) => !row.demo) ? courseStates : []}
          />
          <p className="meta course-results">{filtered.length} {filtered.length === 1 ? "course" : "courses"}</p>

          {courses.length ? (
            registrationGroups.map(({ id, title }) => {
              const entries = courses.filter((row) => registrationGroup(row) === id);
              if (!entries.length) return null;
              return (
                <section key={id} className="learning-archive-grid course-group" aria-labelledby={`course-group-${id}`}>
                  <h3 id={`course-group-${id}`} className="course-group-title heading-rule" data-reveal="">{title}</h3>
                  <div className="learning-entries">
                    {entries.map((row) => <CourseEntry key={row.id} row={row} heading="h4" featured={featuredIds.has(row.id)} />)}
                  </div>
                </section>
              );
            })
          ) : (
            <div className="course-no-results">
              <h3>No courses match your filters</h3>
              <p>Try a different search term or clear the filters.</p>
            </div>
          )}
        </section>
      )}
      <Newsletter site={site} />
    </>
  );
}
