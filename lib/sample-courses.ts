import type { Row } from "@/db";

const samples = [
  {
    course: {
      slug: "sample-writing-from-experience",
      title: "Writing from Experience",
      category: "Reflective writing",
      format: "Self-paced",
      duration: "3 lessons",
      summary: "Turn a lived experience into a short reflective essay with a clear point of view.",
      body: "Start with a moment that stayed with you. Use writing exercises to recall the details and identify the question that moment raises. Then revise your first draft into an essay a reader can follow.",
      audience: "New writers and anyone who keeps a journal\nStudents writing personal or reflective essays",
      outcomes: "Choose a specific moment as the starting point for an essay\nConnect a scene to the larger question it raises\nRevise a short draft for clarity and focus",
    },
    curriculum: [
      { title: "Find the moment", body: "Write freely for ten minutes about a specific scene. Underline what you remember seeing, hearing, or saying." },
      { title: "Move from scene to reflection", body: "Write a short opening scene, then identify what you understand differently now. Use that change to guide the rest of the essay." },
      { title: "Revise for the reader", body: "Read the draft aloud. Cut repeated points, check that each paragraph moves the story or idea forward, and revise the ending." },
    ],
  },
  {
    course: {
      slug: "sample-career-readiness",
      title: "Career Clarity and Interview Skills",
      category: "Career development",
      format: "Self-paced",
      duration: "3 lessons",
      summary: "Explore roles that suit your strengths and prepare concrete examples for your next interview.",
      body: "Use a short inventory of interests, skills, and preferences to compare possible roles. Then practice explaining what you can contribute with examples from study, volunteering, or work.",
      audience: "Students and early-career professionals\nApplicants preparing for job or scholarship interviews",
      outcomes: "Compare two roles against your priorities\nSelect relevant examples for a CV or application\nPractice a concise answer to an interview question",
    },
    curriculum: [
      { title: "Map your strengths and interests", body: "List the tasks you enjoy, skills you have used, and working conditions you value. Compare two possible roles against your list." },
      { title: "Find evidence for your application", body: "Choose a project, volunteering activity, or assignment. Describe your contribution and its outcome in one specific CV bullet." },
      { title: "Practice interview answers", body: "Use the situation, task, action, and result structure to prepare an answer. Say it aloud and revise any part that is hard to follow." },
    ],
  },
  {
    course: {
      slug: "sample-community-research",
      title: "Research for Community Projects",
      category: "Community research",
      format: "Self-paced",
      duration: "3 lessons",
      summary: "Learn to ask a focused research question, gather feedback, and report what you find.",
      body: "Plan a small evaluation for a student initiative or community project. Work from a question your team can act on and finish with a short finding that makes the limits of the evidence clear.",
      audience: "Student teams, volunteers, and first-time project coordinators",
      outcomes: "Turn a broad objective into an answerable question\nDraft a short survey or interview guide\nSummarize findings and explain what further evidence you need",
    },
    curriculum: [
      { title: "Choose a question you can answer", body: "Identify a decision your team needs to make. Write one question whose answer would help inform that decision." },
      { title: "Gather useful feedback", body: "Draft a short set of neutral questions. Decide who you need to hear from and how you will protect their privacy." },
      { title: "Write a finding and explain its limits", body: "Group the responses into themes, choose evidence for one finding, and state whose perspectives may be missing." },
    ],
  },
];

export const sampleCourses: Row[] = samples.map(({ course }, index) => ({
  ...course,
  id: -(index + 1),
  demo: 1,
}));

export function sampleCurriculum(slug: string) {
  return samples.find(({ course }) => course.slug === slug)?.curriculum ?? [];
}
