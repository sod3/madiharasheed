export const impactFigures = [
  { id: "rights-baithak", value: "500+", label: "People reached through Rights Baithak" },
  { id: "impact-research", value: "196", label: "Participants surveyed in impact research" },
  { id: "mathematics", value: "70+", label: "Students taught mathematics" },
  { id: "education-outreach", value: "50+", label: "Students reached through education outreach" },
  { id: "career-guidance", value: "30+", label: "Students guided one-on-one" },
  { id: "summer-camp", value: "45+", label: "Students supported at summer camp" },
] as const;

type ImpactCase = {
  id: string;
  title: string;
  organization: string;
  theme: string;
  period?: string;
  objective: string;
  contribution: string;
  outcome?: string;
};

export const impactCases: ImpactCase[] = [
  {
    id: "rights-baithak",
    title: "Rights Baithak",
    organization: "Young Leaders Conference · School of Leadership",
    theme: "Civic education",
    period: "December 2025 – March 2026",
    objective: "Help students and community members understand how civic rights and responsibilities apply to daily life.",
    contribution: "I helped design the project, led awareness sessions in schools, and supported GenZ Walk alongside the Hammad Foundation.",
    outcome: "500+ people reached through school and community sessions.",
  },
  {
    id: "impact-research",
    title: "Evaluating entrepreneurship training",
    organization: "Delhi Punjabi Saudagran Foundation",
    theme: "Impact research",
    period: "January – July 2026",
    objective: "Evaluate the outcomes of the foundation’s Entrepreneurship Training Program.",
    contribution: "I designed the survey, contacted participants, and analyzed the results to identify priorities for the program.",
    outcome: "Surveyed 196 participants and delivered a quantitative evaluation report with recommendations.",
  },
  {
    id: "digital-inclusion",
    title: "CIRCLE Baji digital inclusion",
    organization: "CIRCLE Women Association",
    theme: "Women’s digital inclusion",
    period: "May 2025 – May 2026",
    objective: "Give more people across Karachi access to digital learning and support as they prepare for work.",
    contribution: "I helped participants get started with CIRCLE Baji, led awareness sessions with community organizations, and managed the Karachi Work Readiness Program cohort.",
    outcome: "Led 5+ awareness and onboarding sessions and helped 30+ participants at the Disabled People’s Welfare Organization get started with CIRCLE Baji.",
  },
  {
    id: "career-guidance",
    title: "Career guidance and scholarship preparation",
    organization: "Mk Volunteers Team",
    theme: "Youth development",
    period: "January – July 2026",
    objective: "Help students choose education and career paths that fit their interests and strengths.",
    contribution: "I held one-on-one career conversations, connected students with mentors, and helped applicants prepare for TCF Tertiary Scholarship interviews.",
    outcome: "Counseled 30+ students and mentored 15+ scholarship applicants.",
  },
  {
    id: "education-outreach",
    title: "Change Makers education outreach",
    organization: "The Citizens Foundation · Alumni Pathways",
    theme: "Education access",
    objective: "Help students learn about opportunities for further education.",
    contribution: "I volunteered with the TCF Change Makers campaign to help students learn about further education and available scholarships.",
    outcome: "50+ students reached through education outreach.",
  },
  {
    id: "summer-camp",
    title: "Summer camp learning support",
    organization: "The Citizens Foundation",
    theme: "Education access",
    objective: "Support students taking part in the TCF Summer Camp.",
    contribution: "I helped students with learning activities during summer camp.",
    outcome: "Supported 45+ students during summer camp.",
  },
  {
    id: "mathematics",
    title: "Mathematics teaching",
    organization: "Education and student support",
    theme: "Education access",
    objective: "Help students build their understanding of mathematics.",
    contribution: "I taught mathematics as part of my work supporting students.",
    outcome: "Taught 70+ students.",
  },
  {
    id: "special-olympics",
    title: "Special Olympics Pakistan",
    organization: "Special Olympics Pakistan",
    theme: "Community inclusion",
    objective: "Support community inclusion through sport.",
    contribution: "I took part in community work with Special Olympics Pakistan.",
  },
];
