import { describe, expect, it } from "vitest";
import {
  NAV_ITEMS,
  PROJECTS,
  SKILL_GROUPS,
  SOCIAL_LINKS,
  TIMELINE,
} from "@/content/site";

// Every skill listed in today's two bento lists (bento.tsx), one entry each.
const TODAY_SKILLS = [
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

describe("PROJECTS", () => {
  it("lists the three current projects with their live sites and images", () => {
    expect(PROJECTS.map((p) => p.slug)).toEqual(["printmycase", "docbook", "citevault"]);
    expect(PROJECTS.map((p) => p.liveUrl)).toEqual([
      "https://print-my-case.vercel.app/",
      "https://docbook-frontend-bkvm.onrender.com",
      "https://cite-vault.vercel.app",
    ]);
    expect(PROJECTS.map((p) => [p.image, p.imageFit])).toEqual([
      ["/PMC.png", "cover"],
      ["/DOC.png", "contain"],
      ["/CV.png", "cover"],
    ]);
  });

  it("gives every project at least one tag and an https live link", () => {
    for (const p of PROJECTS) {
      expect(p.tags.length).toBeGreaterThan(0);
      expect(p.liveUrl.startsWith("https://")).toBe(true);
    }
  });
});

describe("SKILL_GROUPS", () => {
  it("has exactly the frontend, backend, infra and soft-skills groups", () => {
    expect(SKILL_GROUPS.map((g) => g.id)).toEqual([
      "frontend",
      "backend",
      "infra",
      "soft",
    ]);
  });

  it("puts every skill from today's lists in exactly one technical group", () => {
    const all = SKILL_GROUPS.filter((g) => g.id !== "soft").flatMap((g) => g.skills);
    expect(new Set(all).size).toBe(all.length);
    expect([...all].sort()).toEqual([...TODAY_SKILLS].sort());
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
    expect(mail?.href).toBe("mailto:sumitsabarwal7@gmail.com");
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
  it("never leaves a draft entry empty", () => {
    expect(TIMELINE.length).toBeGreaterThan(0);
    for (const e of TIMELINE.filter((e) => e.isDraft)) {
      expect(e.body.trim().length).toBeGreaterThan(0);
    }
  });
});
