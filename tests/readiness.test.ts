import { describe, expect, it } from "vitest";
import { CAREER_SLUGS } from "@/app/types/content";
import { READINESS_NOTE, getReadiness, readiness } from "@/data/readiness";
import { roles } from "@/data/roles";

/** Words and symbols that would sound like a promise about pay, jobs or exam results. */
const PROMISE_PATTERN =
  /guarantee|salary|salaries|\bpay\b|\bearn(s|ing|ings)?\b|lakh|crore|\bhired\b|you will get|certain to pass|[$£€₹]/i;

function allText(slug: (typeof CAREER_SLUGS)[number]): string[] {
  const entry = readiness[slug];
  return [...entry.cvSkills, ...entry.interviewPrompts, ...entry.jobSearchTerms];
}

describe("readiness content", () => {
  it("has an entry for every career path", () => {
    expect(Object.keys(readiness).sort()).toEqual([...CAREER_SLUGS].sort());
  });

  it("gives every path CV skills, interview prompts and job search terms", () => {
    for (const slug of CAREER_SLUGS) {
      const entry = getReadiness(slug);
      expect(entry.cvSkills.length).toBeGreaterThanOrEqual(5);
      expect(entry.interviewPrompts.length).toBeGreaterThanOrEqual(5);
      expect(entry.jobSearchTerms.length).toBeGreaterThanOrEqual(5);
    }
  });

  it("has no blank or repeated items within a list", () => {
    for (const slug of CAREER_SLUGS) {
      const entry = readiness[slug];
      for (const list of [entry.cvSkills, entry.interviewPrompts, entry.jobSearchTerms]) {
        expect(list.every((item) => item.trim().length > 0)).toBe(true);
        expect(new Set(list).size).toBe(list.length);
      }
    }
  });

  it("makes no promises about jobs, pay or exam results", () => {
    for (const slug of CAREER_SLUGS) {
      for (const text of allText(slug)) {
        expect(text).not.toMatch(PROMISE_PATTERN);
      }
    }
  });

  it("contains no links", () => {
    for (const slug of CAREER_SLUGS) {
      for (const text of allText(slug)) {
        expect(text).not.toMatch(/https?:\/\//i);
      }
    }
  });

  it("writes interview prompts as questions or clear instructions", () => {
    for (const slug of CAREER_SLUGS) {
      for (const prompt of readiness[slug].interviewPrompts) {
        expect(prompt).toMatch(/[?.]$/);
      }
    }
  });
});

describe("readiness note", () => {
  it("tells learners the content is a suggestion, not a promise", () => {
    expect(READINESS_NOTE).toContain("suggestions");
    expect(READINESS_NOTE).toContain("promises");
  });
});

describe("readiness and roles", () => {
  it("covers exactly the roles that are defined", () => {
    expect(roles.map((role) => role.id).sort()).toEqual(Object.keys(readiness).sort());
  });
});