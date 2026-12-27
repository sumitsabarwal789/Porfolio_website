// All site copy and links live here; every section reads from this module.

export type Project = {
  slug: string;
  title: string;
  summary: string;
  image: string;
  imageFit: "cover" | "contain";
  tags: string[];
  liveUrl: string;
  repoUrl?: string;
};

export type SkillGroupId = "frontend" | "backend" | "infra" | "soft";
export type SkillGroup = {
  id: SkillGroupId;
  label: string;
  /** One line on what the group covers, shown under its name. */
  summary: string;
  skills: string[];
};

export type TimelineEntry = {
  period: string;
  title: string;
  body: string;
  /** Drafted from existing site copy; Sumit replaces it with his real history. */
  isDraft: boolean;
};

export type SocialLink = {
  label: string;
  href: string;
  icon: "github" | "instagram" | "mail";
};

export type NavItem = { label: string; href: string };

export const PROFILE = {
  name: "Sumit Singh",
  role: "Software Engineer",
  tagline:
    "I build fast, scalable web apps end to end — from the interface people touch to the systems behind it.",
  location: "India · open to remote",
  isAvailable: true,
  email: "sumitsabarwal7@gmail.com",
  about:
    "A passionate software engineer with expertise in modern web development. I build scalable applications with JavaScript, TypeScript and React, and back ends on the MERN stack and Next.js.",
} as const;

export const PROJECTS: Project[] = [
  {
    slug: "printmycase",
    title: "PrintMyCase",
    summary:
      "Capture your favourite memories on a one-of-one phone case. Upload a photo, design the case and order it — protecting your memories, not just your phone.",
    image: "/PMC.png",
    imageFit: "cover",
    tags: ["Next.js", "TypeScript", "Tailwind CSS", "PostgreSQL"],
    liveUrl: "https://print-my-case.vercel.app/",
  },
  {
    slug: "docbook",
    title: "DocBook",
    summary:
      "Busy? No problem. Online doctor consultations that make healthcare easier to reach — book, meet and follow up without the waiting room.",
    image: "/DOC.png",
    imageFit: "contain",
    tags: ["React", "Node.js", "MongoDB", "Docker"],
    liveUrl: "https://docbook-frontend-bkvm.onrender.com",
  },
  {
    slug: "citevault",
    title: "CiteVault",
    summary:
      "Upload a document, ask questions and get answers that cite the passages they come from.",
    image: "/CV.png",
    imageFit: "cover",
    tags: ["Next.js", "TypeScript", "Fastify", "PostgreSQL"],
    liveUrl: "https://cite-vault.vercel.app",
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: "frontend",
    label: "Frontend",
    summary: "Interfaces people see and touch.",
    skills: [
      "HTML/CSS/JS",
      "TypeScript",
      "React",
      "Redux",
      "Zustand",
      "Next.js",
      "Tailwind CSS",
      "Bootstrap",
      "Aceternity",
      "shadcn/ui",
      "Flowbite",
    ],
  },
  {
    id: "backend",
    label: "Backend",
    summary: "APIs, data and real-time systems.",
    skills: [
      "MongoDB",
      "PostgreSQL",
      "MySQL",
      "Zod",
      "WebSockets",
      "Redis",
      "Pub/Sub",
      "OpenAPI",
      "WebRTC",
      "gRPC",
      "Kafka",
      "Python/C++/Java (basics)",
    ],
  },
  {
    id: "infra",
    label: "Infrastructure",
    summary: "Shipping it and keeping it running.",
    skills: [
      "Docker",
      "Kubernetes",
      "CI/CD",
      "Cloudflare Workers",
      "Monorepo/Turborepo",
      "Zapier",
    ],
  },
  {
    id: "soft",
    label: "Soft skills",
    summary: "How I work with people and get things shipped.",
    skills: [
      "Team collaboration",
      "Clear communication",
      "Problem solving",
      "Ownership",
      "Time management",
      "Adaptability",
      "Critical thinking",
      "Attention to detail",
      "Code reviews",
      "Technical writing",
      "Agile / Scrum",
      "Quick learner",
    ],
  },
];

export const TIMELINE: TimelineEntry[] = [
  {
    period: "The start",
    title: "Fell for the web",
    body: "Started with HTML, CSS and JavaScript, then React — and kept going because shipping something people can use never gets old.",
    isDraft: true,
  },
  {
    period: "Going full stack",
    title: "MERN and Next.js",
    body: "Moved to TypeScript and full-stack work: Node and MongoDB, PostgreSQL, Next.js, and validation with Zod.",
    isDraft: true,
  },
  {
    period: "Shipping products",
    title: "PrintMyCase and DocBook",
    body: "Built and deployed a custom phone-case store and an online doctor-consultation platform.",
    isDraft: true,
  },
  {
    period: "Now",
    title: "Systems that scale",
    body: "Working with Docker, Kubernetes, Redis, Kafka and CI/CD — and open to remote roles anywhere in the world.",
    isDraft: true,
  },
];

export const SOCIAL_LINKS: SocialLink[] = [
  {
    label: "GitHub",
    href: "https://github.com/sumitsabarwal789?tab=repositories",
    icon: "github",
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/_sumit_sabarwal_",
    icon: "instagram",
  },
  {
    label: "Email",
    href: `mailto:${PROFILE.email}`,
    icon: "mail",
  },
];

export const NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Projects", href: "/#projects" },
  { label: "Skills", href: "/#skills" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];
