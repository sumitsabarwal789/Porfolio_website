import { AUDITLENS_DB, CITEVAULT_DB, DOCBOOK_DB, PRINTMYCASE_DB, type DatabaseStory } from "./databases";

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
  caseStudy: CaseStudy;
};

/** The project's own page. Every claim here is checked against the project's code. */
export type CaseStudy = {
  problem: string;
  solution: string;
  /** The parts that took engineering, each with what was done about it. */
  decisions: { title: string; body: string }[];
  database: DatabaseStory;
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
};

export type SocialLink = {
  label: string;
  href: string;
  icon: "github" | "instagram" | "mail" | "resume";
};

export type NavItem = { label: string; href: string };

export const PROFILE = {
  name: "Sumit Singh",
  role: "Software Engineer",
  tagline:
    "I build full-stack TypeScript apps, including a document assistant that shows you where every answer came from.",
  location: "India · open to remote",
  isAvailable: true,
  email: "sumitsabarwal5@gmail.com",
  /** The public copy: it leaves out the phone number. */
  resumeUrl: "/Sumit-Singh-Resume.pdf",
  about:
    "I'm a full-stack developer working mostly in TypeScript, React and Node.js. I've built a document assistant that cites its sources, a web page checker that says what to fix first, a doctor-consultation app with live video calls, and a custom phone-case shop with card checkout.",
} as const;

export const PROJECTS: Project[] = [
  {
    slug: "citevault",
    title: "CiteVault",
    summary:
      "Upload a document, ask questions and get answers that cite the passages they come from.",
    image: "/CV.png",
    imageFit: "cover",
    tags: ["RAG", "Next.js", "TypeScript", "Fastify", "PostgreSQL"],
    liveUrl: "https://cite-vault.vercel.app",
    repoUrl: "https://github.com/sumitsabarwal789/CiteVault",
    caseStudy: {
      database: CITEVAULT_DB,
      problem:
        "AI answers about a document are hard to trust when you can't see where they came from. Checking one means searching the whole file yourself.",
      solution:
        "A retrieval-augmented generation (RAG) app. You upload a PDF, text or Markdown file and ask questions about it. Answers stream in with a page number beside them. Click it and the original PDF opens at that page with the passage highlighted.",
      decisions: [
        {
          title: "Search that catches both meaning and exact words",
          body: "Vector search misses names and codes; keyword search misses rephrasing. Each question runs both in Postgres (pgvector and full-text search) and merges the rankings with Reciprocal Rank Fusion.",
        },
        {
          title: "It says no when it doesn't know",
          body: "If the search finds nothing relevant, the app declines to answer without calling the model. That avoids made-up answers and wasted tokens.",
        },
        {
          title: "One user can't reach another's documents",
          body: "Every data-access helper needs a tenant scope that only the auth plugin can create, and filters by user. Someone else's document returns a 404.",
        },
        {
          title: "Uploads that survive failures",
          body: "A background worker extracts, splits and embeds each file, then saves it in one transaction. Temporary errors retry with backoff; files that can never be parsed fail straight away.",
        },
        {
          title: "Costs are capped",
          body: "Each user has daily token limits. The app reserves an estimate before calling a model and corrects it to the real usage afterwards.",
        },
        {
          title: "Answers are tested, not just the code",
          body: "An evaluation runner scores answer accuracy, refusals and citations against a small question set. Linting, type checks and tests run in CI.",
        },
      ],
    },
  },
  {
    slug: "auditlens",
    title: "AuditLens",
    summary:
      "See what to fix first on any web page: one report on its speed, accessibility, SEO and broken links.",
    image: "/AL.png",
    imageFit: "cover",
    tags: ["MCP", "TypeScript", "React", "Node.js", "SQLite"],
    liveUrl: "https://auditlens-production-b4a55ae6.up.railway.app",
    repoUrl: "https://github.com/sumitsabarwal789/AuditLens",
    caseStudy: {
      database: AUDITLENS_DB,
      problem:
        "Testing a web page means running several tools, and each returns its own long list. You still have to work out which problem to fix first.",
      solution:
        "One audit runs four checks and puts every problem in a single list, most important first. You can start it from the website without an account, or run it on your own computer and ask an AI app to do it through the Model Context Protocol (MCP). Audit the page again to see what was fixed and what is new.",
      decisions: [
        {
          title: "Slow audits don't block anyone",
          body: "An audit usually takes one to two minutes. The server saves the job and answers at once, and a separate worker runs it. The website and the AI tools both read progress and results from the same database.",
        },
        {
          title: "Pages can't reach private networks",
          body: "Opening any address a visitor types is risky. Chrome's traffic goes through a small proxy that refuses private addresses, so a page's scripts, images and redirects can't reach them either.",
        },
        {
          title: "Speed scores that hold steadier",
          body: "One Lighthouse run can be unusually fast or slow. The speed check runs three times, one after another, and keeps the run with the middle score.",
        },
        {
          title: "One failed check doesn't lose the rest",
          body: "Each check is saved as soon as it finishes. If one fails, the report still shows the others, and an audit only counts as failed when nothing worked.",
        },
        {
          title: "Open to guests, within limits",
          body: "Visitors can run audits without signing up, and keep them if they create an account later. Limits per person, per network address and per day keep the running costs down.",
        },
      ],
    },
  },
  {
    slug: "docbook",
    title: "DocBook",
    summary:
      "Find a doctor, pay for a slot and have the consultation over live video, with chat and shared notes.",
    image: "/DOC.png",
    imageFit: "contain",
    tags: ["React", "Node.js", "MongoDB", "WebRTC"],
    liveUrl: "https://docbook-frontend-bkvm.onrender.com",
    repoUrl: "https://github.com/sumitsabarwal789/MERN_Projects2/tree/main/docBook",
    caseStudy: {
      database: DOCBOOK_DB,
      problem:
        "Seeing a doctor often means travelling and waiting for a conversation that could have happened from home.",
      solution:
        "Patients search for a doctor, book a hospital visit or an online slot, and pay. Online consultations happen in the browser over video, with chat and notes from the doctor.",
      decisions: [
        {
          title: "Video calls between browsers",
          body: "Calls run peer to peer over WebRTC, with Socket.IO connecting the two sides. A TURN relay can be configured for people behind strict firewalls.",
        },
        {
          title: "Only the right two people get in",
          body: "A room opens from the patient's own paid booking, on its date and within its time slot. For doctors registered on DocBook, only the one who was booked can join.",
        },
        {
          title: "Dropped connections recover",
          body: "When a tab reconnects after a network drop, it replaces its old connection and gets the chat history back, so nobody is locked out of their own call.",
        },
        {
          title: "The browser never sets the price",
          body: "The client says which doctor and which kind of visit; the server looks up the fee. Razorpay's payment signature is checked before a booking is saved.",
        },
      ],
    },
  },
  {
    slug: "printmycase",
    title: "PrintMyCase",
    summary:
      "Upload a photo, position it on a phone case and order it, with card payment and order tracking.",
    image: "/PMC.png",
    imageFit: "cover",
    tags: ["Next.js", "TypeScript", "PostgreSQL", "Stripe"],
    liveUrl: "https://print-my-case.vercel.app/",
    repoUrl: "https://github.com/sumitsabarwal789/PrintMyCase",
    caseStudy: {
      database: PRINTMYCASE_DB,
      problem:
        "Ordering a custom case is a leap of faith if you can't see how your photo will sit on the phone.",
      solution:
        "Customers drag and resize their photo on a preview of their phone, choose the material and finish, and pay by card. A dashboard lets the shop update each order's status.",
      decisions: [
        {
          title: "The preview becomes the print file",
          body: "The photo's position on the preview is redrawn onto a canvas cropped to the case, then uploaded, so the saved image matches what the customer arranged.",
        },
        {
          title: "Payments are handled once",
          body: "Only webhooks signed by Stripe are accepted. Stripe can send the same event again, so an order already marked as paid is skipped, with no duplicate address or second email.",
        },
        {
          title: "Prices are worked out on the server",
          body: "The checkout price comes from the saved configuration, never from the browser, and checkout attempts are limited per account.",
        },
      ],
    },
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
    summary: "APIs, data, AI and real-time systems.",
    skills: [
      "Node.js",
      "Express",
      "Fastify",
      "RAG",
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
      "GitHub Actions",
      "Vercel",
      "Vitest",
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

/** Years are when each project's repository was started. */
export const TIMELINE: TimelineEntry[] = [
  {
    period: "2023",
    title: "First projects",
    body: "Learned by building: page clones in Tailwind CSS, then small apps in React.",
  },
  {
    period: "2024",
    title: "Full-stack apps",
    body: "Built PrintMyCase, a phone-case shop on Next.js and PostgreSQL, and started DocBook, a doctor-consultation app on MongoDB, Express, React and Node.js.",
  },
  {
    period: "2026",
    title: "Reliability and AI",
    body: "Built CiteVault, a document assistant that cites its sources, and AuditLens, a web page checker that also works from AI apps. Went back over PrintMyCase and DocBook to redesign them and tighten their security.",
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
  {
    label: "Résumé",
    href: PROFILE.resumeUrl,
    icon: "resume",
  },
];

export const NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Projects", href: "/#projects" },
  { label: "Skills", href: "/#skills" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];
