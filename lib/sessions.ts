import { cache } from "react";
import type { Row } from "@/db";
import { sessionInquiryType, text } from "./domain";
import { impactCases } from "./impact-data";

export const sessionKinds = ["Workshop", "Interactive discussion", "Talk", "Learning session"];
export const sessionFormats = ["Online", "In person", "Hybrid"];
export const sessionRegistrationStates = ["Coming soon", "Open", "Closed"];
export const sessionTime = cache(() => Date.now());

const archiveSources = [
  { projectId: "career-guidance", slug: "career-guidance-sessions", kind: "Learning session", title: "Career guidance and scholarship preparation" },
  { projectId: "digital-inclusion", slug: "circle-baji-onboarding", kind: "Workshop", title: "CIRCLE Baji digital inclusion sessions" },
  { projectId: "rights-baithak", slug: "rights-baithak-school-sessions", kind: "Learning session", title: "Rights Baithak school sessions" },
];

export const archivedSessions: Row[] = archiveSources.flatMap(({ projectId, slug, kind, title }, index) => {
  const project = impactCases.find(({ id }) => id === projectId);
  if (!project) return [];
  return [{
    id: -(index + 1),
    slug,
    title,
    kind,
    date_label: project.period,
    organizer: project.organization,
    summary: project.objective,
    body: [
      "## What the sessions covered\n" + project.contribution,
      project.outcome && "## What the sessions achieved\n" + project.outcome,
    ].filter(Boolean).join("\n\n"),
    reference_url: "/social-impact#" + project.id,
  }];
});

const sessionStart = (row: Row) => Date.parse(text(row, "starts_at"));

export function sessionPhase(row: Row, stamp: number) {
  const start = sessionStart(row);
  const scheduledEnd = Date.parse(text(row, "ends_at"));
  const end = Number.isFinite(scheduledEnd) ? scheduledEnd : start;
  if (!Number.isFinite(start) || end <= stamp) return "past";
  return start <= stamp ? "in progress" : "upcoming";
}

export function groupSessions(rows: Row[], stamp: number) {
  const upcoming: Row[] = [];
  const past: Row[] = [];
  for (const row of rows) {
    (sessionPhase(row, stamp) === "past" ? past : upcoming).push(row);
  }
  return {
    upcoming: upcoming.sort((a, b) => sessionStart(a) - sessionStart(b)),
    past: past.sort((a, b) => (sessionStart(b) || 0) - (sessionStart(a) || 0)),
  };
}

const sessionDateFormatter = new Intl.DateTimeFormat("en-PK", {
  dateStyle: "long",
  timeStyle: "short",
  timeZone: "Asia/Karachi",
});

export function sessionDate(value: unknown) {
  const timestamp = Date.parse(String(value ?? ""));
  return Number.isFinite(timestamp) ? sessionDateFormatter.format(timestamp) + " PKT" : "";
}

export function sessionInquiry(subject: string) {
  return "/contact?" + new URLSearchParams({ category: sessionInquiryType, subject });
}
