import { describe, expect, it } from "vitest";
import { getGlossaryEntry, glossary } from "@/data/glossary";
import { QUIZ_QUESTIONS } from "@/data/quiz";

describe("glossary", () => {
  it("has an entry for every glossary term used by a quiz question", () => {
    const missing: string[] = [];
    for (const question of QUIZ_QUESTIONS) {
      for (const key of question.glossaryTerms ?? []) {
        if (!getGlossaryEntry(key)) missing.push(`${question.id}: ${key}`);
      }
    }
    expect(missing).toEqual([]);
  });

  it("uses unique kebab-case keys", () => {
    const keys = glossary.map((entry) => entry.key);
    expect(new Set(keys).size).toBe(keys.length);
    for (const key of keys) {
      expect(key).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    }
  });

  it("gives every entry a term, a definition and an everyday example", () => {
    for (const entry of glossary) {
      expect(entry.term.trim()).not.toBe("");
      expect(entry.definition.trim()).not.toBe("");
      expect(entry.example.trim()).not.toBe("");
    }
  });

  it("returns undefined for an unknown key", () => {
    expect(getGlossaryEntry("not-a-real-term")).toBeUndefined();
  });
});