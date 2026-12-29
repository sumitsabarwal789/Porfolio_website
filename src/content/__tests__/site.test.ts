import { describe, expect, it } from "vitest";
import {
  NAV_ITEMS,
  PROJECTS,
  SKILL_GROUPS,
  SOCIAL_LINKS,
  TIMELINE,
} from "@/content/site";

describe("PROJECTS", () => {
  it("leads with CiteVault, each project with its live site and image", () => {
    expect(PROJECTS.map((p) => [p.slug, p.liveUrl, p.image, p.imageFit])).toEqual([
      ["citevault", "https://cite-vault.vercel.app", "/CV.png", "cover"],
      ["auditlens", "https://auditlens-production-b4a55ae6.up.railway.app", "/AL.png", "cover"],
      ["docbook", "https://docbook-frontend-bkvm.onrender.com", "/DOC.png", "contain"],
      ["printmycase", "https://print-my-case.vercel.app/", "/PMC.png", "cover"],
    ]);
  });

  it("tells each project's story: a problem, a solution and at least three decisions", () => {
    for (const { caseStudy: c } of PROJECTS) {
      expect(c.problem).not.toBe("");
      expect(c.solution).not.toBe("");
      expect(c.decisions.length).toBeGreaterThanOrEqual(3);
    }
  });

  it("gives every project at least one tag and an https live link", () => {
    for (const p of PROJECTS) {
      expect(p.tags.length).toBeGreaterThan(0);
      expect(p.liveUrl.startsWith("https://")).toBe(true);
    }
  });
});

// Every technical skill, one entry each.
const TECH_SKILLS = [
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
  "Node.js",
  "Express",
  "Fastify",
  "RAG",
  "GitHub Actions",
  "Vercel",
  "Vitest",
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
  "Docker",
  "Kubernetes",
  "CI/CD",
  "Cloudflare Workers",
  "Monorepo/Turborepo",
  "Zapier",
];

describe("SKILL_GROUPS", () => {
  it("has exactly the frontend, backend, infra and soft-skills groups", () => {
    expect(SKILL_GROUPS.map((g) => g.id)).toEqual([
      "frontend",
      "backend",
      "infra",
      "soft",
    ]);
  });

  it("puts every technical skill in exactly one technical group", () => {
    const all = SKILL_GROUPS.filter((g) => g.id !== "soft").flatMap((g) => g.skills);
    expect(new Set(all).size).toBe(all.length);
    expect([...all].sort()).toEqual([...TECH_SKILLS].sort());
  });

  it("lists 10 to 12 soft skills, none repeated anywhere", () => {
    const soft = SKILL_GROUPS.find((g) => g.id === "soft")!.skills;
    expect(soft.length).toBeGreaterThanOrEqual(10);
    expect(soft.length).toBeLessThanOrEqual(12);
    const all = SKILL_GROUPS.flatMap((g) => g.skills);
    expect(new Set(all).size).toBe(all.length);
  });
});

describe("SOCIAL_LINKS", () => {
  it("links the mail icon to a mailto address, not GitHub", () => {
    const mail = SOCIAL_LINKS.find((l) => l.icon === "mail");
    expect(mail?.href).toBe("mailto:sumitsabarwal5@gmail.com");
  });

  it("has no link to flowbite.com", () => {
    expect(SOCIAL_LINKS.some((l) => l.href.includes("flowbite.com"))).toBe(
      false
    );
  });
});

describe("NAV_ITEMS", () => {
  it("points at home, the two home sections, About and Contact", () => {
    expect(NAV_ITEMS.map((i) => i.href)).toEqual([
      "/",
      "/#projects",
      "/#skills",
      "/about",
      "/contact",
    ]);
  });
});

describe("TIMELINE", () => {
  it("gives every entry a year and a body", () => {
    expect(TIMELINE.length).toBeGreaterThan(0);
    for (const e of TIMELINE) {
      expect(e.period).toMatch(/^\d{4}/);
      expect(e.body.trim()).not.toBe("");
    }
  });
});
