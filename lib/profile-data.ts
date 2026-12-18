import type { Row } from "@/db";

export interface ProfileOrganization extends Row {
  title: string;
  image: string;
  alt: string;
  url: string;
  role: string;
  period: string;
  kind: "program" | "corporate" | "community";
  visible: number;
  position: number;
}

export interface ProfileQualification extends Row {
  title: string;
  issuer: string;
  date_label: string;
  body: string;
  visible: number;
  position: number;
}

export interface ProfileExperience extends Row {
  title: string;
  organization: string;
  logo: string;
  date_label: string;
  location: string;
  kind: "experience" | "fellowship" | "volunteering";
  body: string;
  impact: string;
  url: string;
  visible: number;
  position: number;
}

export interface ProfileAchievement extends Row {
  title: string;
  issuer: string;
  category: string;
  date_label: string;
  signatory: string;
  body: string;
  image: string;
  alt: string;
  featured: number;
  visible: number;
  position: number;
}

export interface ProfileMilestone extends Row {
  title: string;
  date_label: string;
  body: string;
  visible: number;
  position: number;
}

export const profileOrganizations: ProfileOrganization[] = [
  {
    id: 1,
    title: "CIRCLE Women Association",
    image: "/images/orgs/circle-women.webp",
    alt: "CIRCLE Women Association official emblem",
    url: "https://circlewomen.org",
    role: "Ambassador & Volunteer",
    period: "May 2025 – May 2026",
    kind: "community",
    visible: 1,
    position: 1,
  },
  {
    id: 2,
    title: "The Citizens Foundation (TCF)",
    image: "/images/orgs/tcf.webp",
    alt: "The Citizens Foundation logo",
    url: "https://www.tcf.org.pk",
    role: "Alumna & Change Makers Outreach",
    period: "2021 – Present",
    kind: "community",
    visible: 1,
    position: 2,
  },
  {
    id: 3,
    title: "The Capstone Program (TCP)",
    image: "/images/orgs/capstone-program.webp",
    alt: "The Capstone Program logo",
    url: "",
    role: "Cohort 1 Fellow (~13% acceptance)",
    period: "April 2026",
    kind: "program",
    visible: 1,
    position: 3,
  },
  {
    id: 4,
    title: "Enterprise Challenge Pakistan",
    image: "/images/orgs/enterprise-challenge.webp",
    alt: "Enterprise Challenge Pakistan — Prince's Trust International logo",
    url: "",
    role: "Apprentice (Top 9% of 220+ applicants)",
    period: "Oct 2023 – Feb 2024",
    kind: "program",
    visible: 1,
    position: 4,
  },
  {
    id: 5,
    title: "SEED Ventures",
    image: "/images/orgs/seed-ventures.webp",
    alt: "SEED Ventures logo",
    url: "",
    role: "Program co-organizer · ECP apprentice",
    period: "2023 – 2024",
    kind: "program",
    visible: 1,
    position: 5,
  },
  {
    id: 6,
    title: "Manzl Mentorship Program",
    image: "/images/orgs/manzl.webp",
    alt: "Manzl Mentorship Program logo",
    url: "",
    role: "Mentee",
    period: "Cohort 10",
    kind: "program",
    visible: 1,
    position: 6,
  },
  {
    id: 7,
    title: "School of Leadership (YLC)",
    image: "",
    alt: "School of Leadership — Young Leaders Conference",
    url: "",
    role: "National Conference Delegate (150+ selected)",
    period: "Dec 2025 – Mar 2026",
    kind: "program",
    visible: 1,
    position: 7,
  },
  {
    id: 8,
    title: "Delhi Punjabi Saudagran Foundation (DPSF)",
    image: "",
    alt: "Delhi Punjabi Saudagran Foundation",
    url: "",
    role: "Market Researcher",
    period: "Jan 2026 – Jul 2026",
    kind: "community",
    visible: 1,
    position: 8,
  },
  {
    id: 9,
    title: "Mk Volunteers Team",
    image: "",
    alt: "Mk Volunteers Team",
    url: "",
    role: "Career Counselor",
    period: "Jan 2026 – Jul 2026",
    kind: "community",
    visible: 1,
    position: 9,
  },
  {
    id: 10,
    title: "Maple Leaf Cement Factory Limited",
    image: "",
    alt: "Maple Leaf Cement Factory Limited",
    url: "",
    role: "Sales & Marketing Intern",
    period: "Jan 2025 – Mar 2025",
    kind: "corporate",
    visible: 1,
    position: 10,
  },
  {
    id: 11,
    title: "Danzil Events",
    image: "",
    alt: "Danzil Events",
    url: "",
    role: "Assistant Coordinator & Intern",
    period: "May 2025 – Dec 2025",
    kind: "corporate",
    visible: 1,
    position: 11,
  },
  {
    id: 12,
    title: "Luminary Learning Circle Foundation (LLCF)",
    image: "",
    alt: "Luminary Learning Circle Foundation",
    url: "",
    role: "Operations Assistant",
    period: "Jul 2024 – Sep 2024",
    kind: "community",
    visible: 1,
    position: 12,
  },
  {
    id: 13,
    title: "Special Olympics Pakistan",
    image: "",
    alt: "",
    url: "",
    role: "Community involvement",
    period: "",
    kind: "community",
    visible: 1,
    position: 13,
  },
];

export const profileQualifications: ProfileQualification[] = [
  {
    id: 1,
    title: "Bachelor of Business Administration (BBA) — Organizational Behavior Studies",
    issuer: "Iqra University",
    date_label: "October 2026",
    body: "I focused on organizational behavior, how leaders work with teams, and how organizations help people develop their skills.",
    visible: 1,
    position: 1,
  },
  {
    id: 2,
    title: "Bachelor of Business Administration (BBA) — Business Administration & Management",
    issuer: "GU-Tech",
    date_label: "September 2024 – October 2026",
    body: "I studied management, business strategy, market analysis, entrepreneurship, and how organizations operate.",
    visible: 1,
    position: 2,
  },
  {
    id: 3,
    title: "Higher Secondary Certificate (HSC) — Pre-Engineering",
    issuer: "The Citizens Foundation College",
    date_label: "June 2021 – July 2024",
    body: "I completed my intermediate studies in pre-engineering while taking part in student outreach, entrepreneurship challenges, and early internships.",
    visible: 1,
    position: 3,
  },
];

export const profileExperiences: ProfileExperience[] = [
  {
    id: 1,
    title: "Career Counselor",
    organization: "Mk Volunteers Team",
    logo: "",
    date_label: "January 2026 – July 2026 · 7 months",
    location: "Karachi Division, Sindh, Pakistan",
    kind: "experience",
    body: "I helped students find education and career options that fit their interests, strengths, and personalities.\n\n- Guided 30+ students through one-on-one career counseling.\n- Helped 15+ students prepare for TCF Tertiary Scholarship interviews through mentoring, interview guidance, and feedback.\n- Connected students with experienced mentors in their fields of interest, particularly computer science.\n- Helped develop a career counseling framework for students from under-resourced backgrounds using the RIASEC model and the MBTI personality assessment.",
    impact: "Counseled 30+ students one-on-one and mentored 15+ TCF Tertiary Scholarship candidates",
    skills: "Career counseling\nInterview preparation\nMentor coordination",
    url: "",
    visible: 1,
    position: 1,
  },
  {
    id: 2,
    title: "Market Researcher",
    organization: "Delhi Punjabi Saudagran Foundation (DPSF)",
    logo: "",
    date_label: "January 2026 – July 2026 · 7 months",
    location: "Karachi, Sindh, Pakistan",
    kind: "experience",
    body: "I evaluated the DPSF Entrepreneurship Training Program to understand how well it was working.\n\n- Designed a survey and collected quantitative data from 196 participants.\n- Coordinated participant outreach and follow-up to improve the quality of responses.\n- Analyzed the results and wrote a report with recommendations based on the findings.",
    impact: "Surveyed 196 participants and delivered a quantitative evaluation report",
    skills: "Survey design\nQuantitative analysis\nReport writing",
    url: "",
    visible: 1,
    position: 2,
  },
  {
    id: 3,
    title: "Fellow — Cohort 1",
    organization: "The Capstone Program (TCP)",
    logo: "/images/orgs/capstone-program.webp",
    date_label: "April 2026 · 1 month",
    location: "Karachi Division, Sindh, Pakistan",
    kind: "fellowship",
    body: "I was selected for an intensive career readiness fellowship that accepted about 13% of applicants nationwide.\n\n- Learned from mentors and professionals from McKinsey & Company, IBA, the International Trade Centre (ITC), the State Bank of Pakistan, and the London Strategy Centre.\n- Completed the Design Your Zindagi (DYZ) workshop, held in collaboration with Stanford University and IBA, and used design thinking to explore career options and solve problems.\n- Worked on career planning, executive communication, my LinkedIn profile, and presentation skills with peers from across Pakistan.",
    impact: "Completed Design Your Zindagi through a fellowship with a nationwide acceptance rate of about 13%",
    skills: "Design thinking\nExecutive communication\nPresentation",
    url: "",
    visible: 1,
    position: 3,
  },
  {
    id: 4,
    title: "Conference Participant — Young Leaders Conference (YLC)",
    organization: "School of Leadership",
    logo: "",
    date_label: "December 2025 – March 2026 · 4 months",
    location: "Karachi, Sindh, Pakistan",
    kind: "fellowship",
    body: "I was selected as one of 150+ delegates from across Pakistan for the Young Leaders Conference (YLC). I approached sponsors and raised funds to attend.\n\n- Helped design and run Rights Baithak, a social action project about civic rights and responsibilities.\n- Led school sessions on students’ rights and responsibilities.\n- Supported GenZ Walk alongside the Hammad Foundation to promote human rights and civic participation.",
    impact: "Reached 500+ people through Rights Baithak and joined a national cohort of 150+ young leaders",
    skills: "Community outreach\nFacilitation\nProject planning",
    url: "",
    visible: 1,
    position: 4,
  },
  {
    id: 5,
    title: "Ambassador & Volunteer",
    organization: "CIRCLE Women Association",
    logo: "/images/orgs/circle-women.webp",
    date_label: "May 2025 – May 2026 · 1 year 1 month",
    location: "Karachi Division, Sindh, Pakistan",
    kind: "volunteering",
    body: "I led projects across Karachi that helped women gain digital skills and prepare for work.\n\n- Managed the Karachi cohort of the Work Readiness Program (WRP) as a CIRCLE ambassador from 26 to 30 May 2025.\n- Led 5+ CIRCLE Baji awareness and onboarding sessions with community organizations, including Salma Ghar and RLCC.\n- Ran two sessions at the Disabled People’s Welfare Organization and helped 30+ participants get started with CIRCLE Baji.\n- Represented CIRCLE Women Association at PSTD and partner events.\n- Led work readiness sessions with Faysal Bank and digital literacy sessions with Aga Khan from May to October 2025.",
    impact: "Led 5+ community sessions, helped 30+ participants get started at DPWO, and managed the Karachi WRP cohort",
    skills: "Digital literacy training\nCohort coordination\nCommunity outreach",
    url: "https://circlewomen.org",
    visible: 1,
    position: 5,
  },
  {
    id: 6,
    title: "Assistant Coordinator & Intern",
    organization: "Danzil Events",
    logo: "",
    date_label: "May 2025 – December 2025 · 8 months",
    location: "Karachi Division, Sindh, Pakistan",
    kind: "experience",
    body: "I joined as an intern during my second semester, from May to July 2025. I became a part-time assistant coordinator during my third semester, from August to December 2025.\n\n- Coordinated events from planning to delivery, including vendor logistics and on-site operations.\n- Kept teams, partners, and sponsors informed by email and phone.\n- Drafted and managed memoranda of understanding (MoUs), proposals, and sponsorship letters.",
    impact: "Spent eight months in startup operations, coordinating with partners and preparing MoUs and sponsorship proposals",
    skills: "Event operations\nVendor logistics\nStakeholder communication",
    url: "",
    visible: 1,
    position: 6,
  },
  {
    id: 7,
    title: "Sales & Marketing Intern",
    organization: "Maple Leaf Cement Factory Limited",
    logo: "",
    date_label: "January 2025 – March 2025 · 3 months",
    location: "Karachi Division, Sindh, Pakistan",
    kind: "experience",
    body: "I completed an internship during my first semester at university, where I researched the construction materials market and worked directly with business customers.\n\n- Studied what construction firms needed and how they chose materials for different projects.\n- Promoted HD Putty products and helped with direct customer outreach.",
    impact: "Researched the business market for construction materials and supported outreach for HD Putty",
    skills: "B2B market research\nClient outreach",
    url: "",
    visible: 1,
    position: 7,
  },
  {
    id: 8,
    title: "Assistant",
    organization: "Luminary Learning Circle Foundation (LLCF)",
    logo: "",
    date_label: "July 2024 – September 2024 · 3 months",
    location: "Karachi Division, Sindh, Pakistan",
    kind: "experience",
    body: "I joined after completing my higher secondary studies at TCF College.\n\n- Helped with day-to-day operations and administrative work.\n- Made outreach calls, corresponded with investors by email, and coordinated visits.",
    impact: "Gained early experience in investor correspondence and day-to-day operations",
    skills: "Operations support\nStakeholder outreach",
    url: "",
    visible: 1,
    position: 8,
  },
  {
    id: 9,
    title: "Apprentice — Entrepreneurship Apprenticeship Program",
    organization: "Enterprise Challenge Pakistan",
    logo: "/images/orgs/enterprise-challenge.webp",
    date_label: "October 2023 – February 2024 · 5 months",
    location: "Karachi Division, Sindh, Pakistan",
    kind: "fellowship",
    body: "I was selected among the top 9% of 220+ applicants for a youth entrepreneurship apprenticeship organized by Prince’s Trust International and SEED Ventures.\n\n- Practiced developing business ideas and solving practical problems.\n- Identified social and economic challenges and designed solutions aligned with the UN Sustainable Development Goals (SDGs).",
    impact: "Selected among the top 9% of 220+ applicants and developed venture ideas aligned with the UN Sustainable Development Goals",
    skills: "Venture design\nProblem framing",
    url: "",
    visible: 1,
    position: 9,
  },
  {
    id: 10,
    title: "Mentee — English Communication Curriculum (Cohort 10)",
    organization: "Manzl Mentorship Program",
    logo: "/images/orgs/manzl.webp",
    date_label: "Cohort 10",
    location: "Karachi, Pakistan",
    kind: "fellowship",
    body: "I joined Manzl’s mentorship program and completed the English Communication Curriculum for Cohort 10.\n\n- Took part in mentoring, reflection, and workshops on leadership, executive communication, career planning, and professional growth.",
    impact: "Completed the English Communication Curriculum for Manzl’s tenth cohort",
    skills: "Professional communication\nCareer planning",
    url: "",
    visible: 1,
    position: 10,
  },
  {
    id: 11,
    title: "Outreach Volunteer — Change Makers Campaign",
    organization: "The Citizens Foundation (TCF)",
    logo: "/images/orgs/tcf.webp",
    date_label: "Alumni Pathways",
    location: "Karachi, Pakistan",
    kind: "volunteering",
    body: "I volunteered with The Citizens Foundation’s Change Makers campaign and helped students learn about higher education and scholarship opportunities.",
    impact: "Helped TCF students explore higher education and scholarships",
    skills: "Student outreach\nEducation outreach",
    url: "https://www.tcf.org.pk",
    visible: 1,
    position: 11,
  },
];

export const profileAchievements: ProfileAchievement[] = [
  {
    id: 1,
    title: "Certificate of Completion — The Capstone Program (Cohort 1)",
    issuer: "The Capstone Program (TCP)",
    category: "Fellowships & Programs",
    date_label: "April 2026",
    signatory: "Fawad Faruqi (Program Facilitator) & Hassam Alam (Founder)",
    body: "I completed a career readiness fellowship that accepted about 13% of applicants nationwide. I met professionals from McKinsey, IBA, ITC, and SBP and took part in the Design Your Zindagi workshop held in collaboration with Stanford and IBA.",
    image: "/images/certificates/capstone-program-tcp.webp",
    alt: "Certificate of Completion awarded to Madiha Rasheed for Cohort 1 of The Capstone Program",
    featured: 1,
    visible: 1,
    position: 1,
  },
  {
    id: 2,
    title: "Certificate of Appreciation — WRP Training Cohort (Karachi)",
    issuer: "CIRCLE Women Association",
    category: "Leadership & Advocacy",
    date_label: "26–30 May 2025",
    signatory: "Sadaffe Abid (CEO & Founder, CIRCLE Women Association)",
    body: "CIRCLE recognized my work as an ambassador managing the Karachi training cohort for its Work Readiness Program (WRP).",
    image: "/images/certificates/circle-wrp-ambassador.webp",
    alt: "Certificate of Appreciation from CIRCLE Women Association to Madiha Rasheed for managing the WRP Training Cohort Karachi",
    featured: 1,
    visible: 1,
    position: 2,
  },
  {
    id: 3,
    title: "Certificate of Participation — Enterprise Challenge Pakistan (2023–24)",
    issuer: "Prince's Trust International & SEED Ventures",
    category: "Fellowships & Programs",
    date_label: "24 February 2024",
    signatory: "Will Straw (CEO, Prince's Trust International) & Shaista Ayesha (CEO, SEED Ventures)",
    body: "I was selected among the top 9% of 220+ applicants for Enterprise Challenge Pakistan, described by its organizers as Pakistan’s largest entrepreneurship challenge for young people. Jubilee Life Insurance and Engro Foundation supported the event.",
    image: "/images/certificates/ecp-enterprise-challenge.webp",
    alt: "Enterprise Challenge Pakistan 2023–24 certificate of participation awarded to Madiha Rasheed",
    featured: 1,
    visible: 1,
    position: 3,
  },
  {
    id: 4,
    title: "Certificate of Appreciation — Nano Influencer Training Academy 2025",
    issuer: "CIRCLE Women Association & Nano Influencer Academy",
    category: "Training & Mentorship",
    date_label: "2025",
    signatory: "Sadaffe Abid (CEO & Founder, CIRCLE Women Association)",
    body: "I completed a three-day training program on digital communication, content strategy, and community storytelling.",
    image: "/images/certificates/circle-nano-influencer.webp",
    alt: "Certificate of Appreciation for Madiha Rasheed completing Nano Influencer Training Academy 2025",
    featured: 0,
    visible: 1,
    position: 4,
  },
  {
    id: 5,
    title: "Certificate of Appreciation — Manzl Mentorship Program (Cohort 10)",
    issuer: "Manzl",
    category: "Training & Mentorship",
    date_label: "Cohort 10",
    signatory: "Shaan Mehdi, Shayaan Mehdi & Umad Khan (Co-Founders)",
    body: "I completed Manzl’s English Communication Curriculum and took part in mentoring on leadership, communication, and career planning.",
    image: "/images/certificates/manzl-mentorship.webp",
    alt: "Manzl Certificate of Appreciation - Mentee awarded to Madiha Rasheed for Cohort 10",
    featured: 0,
    visible: 1,
    position: 5,
  },
  {
    id: 6,
    title: "Change Makers Outreach Recognition",
    issuer: "The Citizens Foundation (TCF)",
    category: "Community & Outreach",
    date_label: "Alumni Pathways",
    signatory: "Shazia Kamal (EVP Alumni Pathways, The Citizens Foundation)",
    body: "TCF recognized my work in its outreach campaign, where I helped students learn about educational opportunities and encouraged them to pursue them.",
    image: "/images/certificates/tcf-change-makers.webp",
    alt: "The Citizens Foundation Change Makers certificate awarded to Madiha Rasheed",
    featured: 1,
    visible: 1,
    position: 6,
  },
  {
    id: 7,
    title: "Rights Baithak Social Action Project — 500+ Individuals Reached",
    issuer: "School of Leadership · Young Leaders Conference (YLC)",
    category: "Leadership & Advocacy",
    date_label: "December 2025 – March 2026",
    signatory: "National Delegate (150+ selected across Pakistan)",
    body: "I helped design and lead Rights Baithak, a social action project that reached 500+ students and community members with sessions on civic rights and participation. I also supported GenZ Walk with the Hammad Foundation.",
    image: "",
    alt: "",
    featured: 1,
    visible: 1,
    position: 7,
  },
  {
    id: 8,
    title: "DPSF Entrepreneurship Training Program Impact Evaluation",
    issuer: "Delhi Punjabi Saudagran Foundation",
    category: "Research & Strategy",
    date_label: "January 2026 – July 2026",
    signatory: "Market Researcher",
    body: "I designed a quantitative study with 196 participants to evaluate the program’s outcomes. I analyzed the results and delivered recommendations based on the findings.",
    image: "",
    alt: "",
    featured: 0,
    visible: 1,
    position: 8,
  },
];

export const profileMilestones: ProfileMilestone[] = [
  {
    id: 1,
    title: "Career Counselor & Impact Researcher",
    date_label: "2026",
    body: "While working on my dual-focus BBA studies, I completed The Capstone Program fellowship, which accepted about 13% of applicants. I also counseled 30+ students with Mk Volunteers Team and led a study with 196 participants at DPSF.",
    visible: 1,
    position: 1,
  },
  {
    id: 2,
    title: "Young Leaders Conference & Rights Baithak",
    date_label: "2025 – 2026",
    body: "I was one of 150+ delegates from across Pakistan at the School of Leadership’s Young Leaders Conference and helped lead Rights Baithak. Our sessions on civic rights and responsibilities reached 500+ people.",
    visible: 1,
    position: 2,
  },
  {
    id: 3,
    title: "CIRCLE Ambassador, Startup Operations & Corporate Internship",
    date_label: "2025",
    body: "I managed CIRCLE Women Association’s Karachi Work Readiness Program cohort, led work readiness and digital literacy sessions with Faysal Bank and Aga Khan, coordinated operations at Danzil Events, and interned at Maple Leaf Cement.",
    visible: 1,
    position: 3,
  },
  {
    id: 4,
    title: "Enterprise Challenge Pakistan & Foundation in Management",
    date_label: "2023 – 2024",
    body: "I was selected among the top 9% of 220+ applicants for Enterprise Challenge Pakistan. After graduating from TCF College, I worked as an operations assistant at the Luminary Learning Circle Foundation before beginning my BBA studies.",
    visible: 1,
    position: 4,
  },
];

export const profileGalleryCertificates: Row[] = profileAchievements
  .filter((a) => !!a.image)
  .map((a) => ({
    id: -a.id,
    title: a.title,
    category: a.category,
    issuer: a.issuer,
    date_label: a.date_label,
    image: a.image,
    thumbnail: a.image.replace("/certificates/", "/certificates/previews/"),
    alt: a.alt,
    body: a.body,
    video: "",
    visible: 1,
    position: a.position,
  }));

export const coreCompetencies = [
  {
    group: "Strategy & Research",
    items: ["Capability Building", "Growth Strategy", "Impact Evaluation", "Market & Quantitative Research", "Report Writing"],
  },
  {
    group: "Leadership & Facilitation",
    items: ["Work Readiness Facilitation", "Digital Literacy Training", "Career Counseling (RIASEC & MBTI)", "Public Speaking & Presentations", "Design Thinking (DYZ)"],
  },
  {
    group: "Operations & Partnerships",
    items: ["Stakeholder Engagement", "MoUs, Proposals & Sponsorships", "Event Operations & Logistics", "Community Mobilization", "Networking"],
  },
];
