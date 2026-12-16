import { describe, expect, it } from "vitest";
import type { QuizAnswers, QuizResult } from "@/app/types/quiz";
import {
  computeRoleScores,
  createEmptyQuizAnswers,
  explainMatch,
  NEUTRAL_EXAMPLE_ROLE_IDS,
  recommendRoles,
} from "@/lib/recommend";

function answers(overrides: Partial<QuizAnswers> = {}): QuizAnswers {
  return { ...createEmptyQuizAnswers(), ...overrides };
}

function expectRanked(result: QuizResult) {
  if (result.kind !== "ranked") {
    throw new Error(`Expected a ranked result, got "${result.kind}".`);
  }
  return result;
}

describe("recommendRoles: neutral results", () => {
  it("returns SOC, GRC and AppSec as unranked examples when every question is skipped", () => {
    const result = recommendRoles(createEmptyQuizAnswers());
    expect(result).toEqual({ kind: "neutral", exampleRoleIds: ["soc", "grc", "appsec"] });
    expect(NEUTRAL_EXAMPLE_ROLE_IDS).toEqual(["soc", "grc", "appsec"]);
  });

  it("returns a neutral result when only Unsure is chosen", () => {
    expect(recommendRoles(answers({ interests: ["unsure"] })).kind).toBe("neutral");
  });

  it("ignores unknown option IDs", () => {
    const result = recommendRoles(
      answers({ interests: ["does-not-exist"], workStyle: "also-missing" }),
    );
    expect(result.kind).toBe("neutral");
  });

  it("does not let 'none' or 'learning' coding comfort add points", () => {
    expect(recommendRoles(answers({ codingComfort: "none" })).kind).toBe("neutral");
    expect(recommendRoles(answers({ codingComfort: "learning" })).kind).toBe("neutral");
  });

  it("does not score settings-only answers", () => {
    const result = recommendRoles(
      answers({ currentKnowledge: "basic-it", weeklyHours: 5, budget: "free-only" }),
    );
    expect(result.kind).toBe("neutral");
  });
});

describe("computeRoleScores: points", () => {
  it("adds 3 points per interest to each mapped role", () => {
    const scores = computeRoleScores(answers({ interests: ["investigating-alerts"] }));
    expect(scores.soc.total).toBe(3);
    expect(scores.dfir.total).toBe(3);
    expect(scores.soc.interestPoints).toBe(3);
    expect(scores.soc.interestMatchCount).toBe(1);
    expect(scores.vapt.total).toBe(0);
  });

  it("adds 2 points for work style", () => {
    const scores = computeRoleScores(answers({ workStyle: "building-and-coding" }));
    expect(scores.appsec.workStylePoints).toBe(2);
    expect(scores.cloud.total).toBe(2);
    expect(scores.malware.total).toBe(2);
    expect(scores.soc.total).toBe(0);
  });

  it("adds 1 point to AppSec, Malware and Cloud only when comfortable with coding", () => {
    const scores = computeRoleScores(answers({ codingComfort: "comfortable" }));
    expect(scores.appsec.codingPoints).toBe(1);
    expect(scores.malware.codingPoints).toBe(1);
    expect(scores.cloud.codingPoints).toBe(1);
    expect(scores.grc.total).toBe(0);
  });

  it("counts at most two interests and ignores the rest", () => {
    const scores = computeRoleScores(
      answers({
        interests: ["investigating-alerts", "finding-weaknesses", "policies-and-risk"],
      }),
    );
    expect(scores.soc.total).toBe(3);
    expect(scores.vapt.total).toBe(3);
    expect(scores.grc.total).toBe(0);
  });

  it("counts a repeated interest only once", () => {
    const scores = computeRoleScores(
      answers({ interests: ["policies-and-risk", "policies-and-risk"] }),
    );
    expect(scores.grc.total).toBe(3);
  });

  it("records which answers contributed points", () => {
    const scores = computeRoleScores(
      answers({ interests: ["finding-weaknesses"], workStyle: "testing-systems" }),
    );
    expect(scores.vapt.contributions).toEqual([
      { questionId: "interests", optionId: "finding-weaknesses", points: 3 },
      { questionId: "work-style", optionId: "testing-systems", points: 2 },
    ]);
  });
});

describe("recommendRoles: ranking", () => {
  it("breaks equal scores alphabetically by role ID and returns only roles with points", () => {
    const result = expectRanked(recommendRoles(answers({ interests: ["investigating-alerts"] })));
    expect(result.topMatches.map((match) => match.roleId)).toEqual(["dfir", "soc"]);
    expect(result.topMatches.map((match) => match.rank)).toEqual([1, 2]);
    expect(result.allScores).toHaveLength(8);
  });

  it("returns the top three for a combined profile", () => {
    const result = expectRanked(
      recommendRoles(
        answers({
          interests: ["finding-weaknesses", "tracking-adversaries"],
          workStyle: "testing-systems",
        }),
      ),
    );
    // appsec 5, vapt 5, cti 3, soc 3
    expect(result.topMatches.map((match) => match.roleId)).toEqual(["appsec", "vapt", "cti"]);
  });

  it("breaks equal totals by interest match before alphabetical order", () => {
    const result = expectRanked(
      recommendRoles(
        answers({
          interests: ["investigating-alerts"],
          workStyle: "building-and-coding",
          codingComfort: "comfortable",
        }),
      ),
    );
    // soc 3 and dfir 3 (interest match); appsec 3, cloud 3, malware 3 (no interest match)
    expect(result.allScores.slice(0, 5).map((score) => score.roleId)).toEqual([
      "dfir",
      "soc",
      "appsec",
      "cloud",
      "malware",
    ]);
    expect(result.topMatches.map((match) => match.roleId)).toEqual(["dfir", "soc", "appsec"]);
  });

  it("gives the same result for the same answers", () => {
    const input = answers({
      interests: ["protecting-cloud-systems"],
      workStyle: "building-and-coding",
      codingComfort: "comfortable",
    });
    expect(recommendRoles(input)).toEqual(recommendRoles(input));
  });
});

describe("explainMatch", () => {
  it("explains a match using the actual answers", () => {
    const scores = computeRoleScores(
      answers({ interests: ["investigating-alerts"], workStyle: "monitoring-and-responding" }),
    );
    const explanation = explainMatch(scores.soc);

    expect(explanation.roleId).toBe("soc");
    expect(explanation.totalPoints).toBe(5);
    expect(explanation.reasons).toHaveLength(2);
    expect(explanation.reasons[0].text).toContain("Investigating alerts");
    expect(explanation.reasons[0].text).toContain("+3");
    expect(explanation.summary).toBe("2 of your answers pointed to this role (5 points).");
  });

  it("says so when no answer pointed to a role", () => {
    const scores = computeRoleScores(createEmptyQuizAnswers());
    const explanation = explainMatch(scores.grc);

    expect(explanation.reasons).toEqual([]);
    expect(explanation.summary).toContain("None of your answers");
  });
});