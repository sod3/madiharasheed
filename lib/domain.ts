import type { Row } from "@/db";
import { aboutStoryDefaults } from "./about-story";
import { impactFigures } from "./impact-data";

export const courseFormats = [
  "Live online",
  "Self-paced",
  "In-person workshop",
  "On-demand video",
  "Free resource",
];

export const courseStates = [
  "Upcoming",
  "Ongoing",
  "Self-paced",
  "Registration closed",
  "Coming soon",
];

export const sessionInquiryType = "Session or workshop registration";

export const inquiryTypes = [
  "Course or workshop registration",
  sessionInquiryType,
  "Speaking invitation",
  "Capability building collaboration",
  "Research & strategy consultation",
  "Media and interviews",
  "General inquiry",
];

export const legacyPrototypeDefaults: Record<string, string> = {
  hero_label: "Writer · Educator · Lifelong Learner",
  hero_line_1: "Words that inspire.",
  hero_line_2: "Knowledge that empowers.",
  hero_line_3: "Experiences that transform.",
  hero_description:
    "A space for meaningful reflections, transformative learning, and ideas shaped by a journey of professional excellence, curiosity, and purpose.",
  hero_image: "/images/writing-desk.webp",
  about_image: "/images/writing-workshop.webp",
  intro_title: "The work behind the words",
  newsletter_title: "A little wisdom in your inbox.",
  newsletter_description:
    "Receive thoughtful reflections, valuable insights, learning resources, and updates on upcoming courses directly in your inbox.",
};

export const previousHomepageDefaults: Record<string, readonly string[]> = {
  hero_label: ["Capability building & growth strategy"],
  hero_line_1: ["Building capabilities.", "On learning,"],
  hero_line_2: ["Inspiring growth.", "growth, and"],
  hero_line_3: ["Creating meaningful impact.", "possibility."],
  hero_description: [
    "I work across leadership, entrepreneurship, and education to help people and communities build the skills to shape their own futures.",
    "Essays, field notes, and conversations shaped by my work in education, leadership, and community.",
    "I write about what shapes us and bring people together to learn.",
  ],
  nav_order: ["Home,About,Experience,Social Impact,Courses,Insights,Contact"],
  newsletter_title: ["Field notes on growth."],
  newsletter_description: [
    "Get new essays, research reflections, and workshop announcements by email.",
    "New essays, research reflections, and invitations to upcoming sessions, delivered by email.",
  ],
};

export const previousNavigationOrder = "Home,Writing,Sessions,Courses,About,Social Impact,Contact";

export const defaults = {
  site_title: "Madiha Rasheed",
  author_name: "Madiha Rasheed",
  hero_label: "The Writing Room",
  hero_line_1: "I believe in faith,",
  hero_line_2: "growth, and the",
  hero_line_3: "power of community.",
  hero_description:
    "I'm Madiha Rasheed, a storyteller who aspires to nurture souls through heartfelt words and meaningful stories. I believe that embracing our imperfections helps us become the best versions of ourselves.",
  hero_video: "/videos/hero-writing.mp4",
  hero_image: "",
  hero_alt: "Madiha Rasheed",
  intro_title: "How do people build the skills to grow?",
  intro_body:
    "My work in Karachi has taken me from classrooms and community sessions to entrepreneurship research and career counseling. Along the way, I’ve seen how people find their first opportunities and what kinds of support help them take the next step.\n\nI draw on those experiences in my work on capability building, leadership development, and strategy.",
  intro_quote:
    "Sustainable economic growth is closely linked with strong entrepreneurship, leadership, and capacity building within individuals and organizations.",
  about_image: "",
  about_image_alt: "Madiha Rasheed",
  ...aboutStoryDefaults,
  background:
    "I studied pre-engineering at The Citizens Foundation College before moving into business administration at Iqra University and GU-Tech. An entrepreneurship apprenticeship gave me a chance to work on practical solutions to social and economic problems. I carried that interest into research, career counseling, and youth civic projects.\n\n## Looking forward\n\nI aspire to work as a capability-building consultant and growth strategist. I want to help organizations understand what their teams and communities need and design learning and leadership programs that meet those needs.",
  philosophy:
    "I believe people grow when they understand their strengths and have room to put them to use. Organizations can help by building clear systems, using research to guide decisions, and making room for more people to lead. That’s how individual growth can make a lasting difference in a community.\n\nI believe personal mentorship, careful research, and AI-assisted learning tools can help more people build skills they can use in everyday life.",
  beyond:
    "Outside my studies and consulting work, I take part in youth civic projects such as Rights Baithak and GenZ Walk. I also mentor scholarship applicants and participate in design thinking and leadership networks across Pakistan.",
  professional_bio: "",
  media_kit: "",
  statistics: impactFigures.map(({ value, label }) => value + "|" + label).join("\n"),
  speaking_topics:
    "Capability building for emerging leaders and organizations\nYouth entrepreneurship and problem-solving aligned with the UN Sustainable Development Goals\nCareer readiness, the RIASEC and MBTI frameworks, and scholarship mentoring\nDigital inclusion and work readiness for women\nEvaluating the impact of social programs",
  speaking_types:
    "University talks and youth leadership panels\nCareer and work readiness workshops\nProjects that help organizations build their capacity\nResearch, impact assessment, and strategy projects",
  speaking_intro:
    "I work with universities, social enterprises, nonprofits, and student networks on workshops, talks, and projects that draw on my experience across Pakistan.",
  email: "madiha2201103@gmail.com",
  whatsapp: "",
  linkedin: "https://www.linkedin.com/in/madiha-rasheed-39660b290/",
  instagram: "",
  facebook: "",
  youtube: "",
  other_social: "",
  newsletter_title: "A Letter from Madiha",
  newsletter_description:
    "I’d love to write to you about what faith, growth, and community teach me in everyday life. I’ll share personal essays, learning resources, and invitations to workshops and sessions at The Writing Room.",
  nav_order: "Home,About,Writings,Sessions,Courses,Contact",
  show_gallery: "1",
  show_speaking: "1",
  show_resources: "1",
  show_testimonials: "1",
};

export type Settings = typeof defaults;

export function href(value: unknown) {
  if (typeof value !== "string" || !value.trim()) return "";
  if (/^\/(?!\/)[^\\\s]*$/.test(value)) return value;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password ? url.href : "";
  } catch {
    return "";
  }
}

export function phone(value: string) {
  const number = value.replace(/[\s()+-]/g, "");
  return /^[1-9]\d{7,14}$/.test(number) ? number : "";
}

export function whatsapp(number: string, message: string) {
  return phone(number) ? "https://wa.me/" + phone(number) + "?text=" + encodeURIComponent(message) : "";
}

export function date(value: unknown) {
  if (!value) return "";
  const timestamp = new Date(String(value));
  return Number.isNaN(timestamp.getTime())
    ? ""
    : new Intl.DateTimeFormat("en", { dateStyle: "long", timeZone: "UTC" }).format(timestamp);
}

export function readings(value: unknown) {
  return Math.max(1, Math.ceil(String(value ?? "").trim().split(/\s+/).length / 220)) + " min read";
}

export function text(row: Row, key: string) {
  return String(row[key] ?? "");
}

export const openCourse = (row: Row) => !row.demo && courseStates.slice(0, 3).includes(text(row, "availability"));
export const isWorkshop = (row: Row) => row.format === "In-person workshop";

export function categories(rows: Row[]) {
  return [...new Set(rows.map((row) => text(row, "category")).filter(Boolean))].sort();
}

export type Query = Record<string, string | string[] | undefined>;

export function q(query: Query, key: string, max = 160) {
  const value = query[key];
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export const stars = (rating: number) =>
  "★".repeat(Math.min(5, Math.max(0, Math.round(rating)))) +
  "☆".repeat(5 - Math.min(5, Math.max(0, Math.round(rating))));
