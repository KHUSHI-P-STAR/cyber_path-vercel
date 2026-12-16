// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import DiscoverPage from "@/app/cyberpath/discover/page";
import ExplorePage from "@/app/cyberpath/explore/page";
import RoadmapPage, { generateStaticParams } from "@/app/cyberpath/roadmap/[role]/page";
import { DiscoveryFlow } from "@/components/discover/DiscoveryFlow";
import { RoadmapIndexRedirect } from "@/components/roadmap/RoadmapIndexRedirect";
import { RoadmapView } from "@/components/roadmap/RoadmapView";
import { answersFromSelections, toggleOption } from "@/lib/recommend/answers";
import { renderOnServer, renderWithState, savedState } from "./helpers/userState";


const nav = vi.hoisted(() => ({ replace: vi.fn() }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: nav.replace }),
  usePathname: () => "/cyberpath",
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
}));
vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: { href: string; children: ReactNode } & Record<string, unknown>) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

beforeEach(() => nav.replace.mockClear());
afterEach(cleanup);

const FOUNDATION = ["found-f1", "found-f2", "found-f3", "found-f4", "found-f5", "found-f6"];
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
// Each option's label also holds its description, so match on the start of the label.
const matcher = (label: string | RegExp): RegExp => (typeof label === "string" ? new RegExp(`^${label}`) : label);
const option = (label: string | RegExp) => screen.getByLabelText(matcher(label)) as HTMLInputElement;
const pick = (label: string | RegExp) => fireEvent.click(option(label));

/* ---------- Answer mapping ---------- */

describe("answersFromSelections", () => {
  it("maps picked options on every question to quiz answers", () => {
    expect(
      answersFromSelections({
        interests: ["investigating-alerts", "tracking-adversaries"],
        "work-style": ["monitoring-and-responding"],
        "coding-comfort": ["comfortable"],
        "current-knowledge": ["basic-it"],
        "weekly-hours": ["10"],
        budget: ["open-to-paid"],
      }),
    ).toEqual({
      interests: ["investigating-alerts", "tracking-adversaries"],
      workStyle: "monitoring-and-responding",
      codingComfort: "comfortable",
      currentKnowledge: "basic-it",
      weeklyHours: 10,
      budget: "open-to-paid",
    });
  });

  it("leaves skipped questions empty and ignores unknown options", () => {
    expect(answersFromSelections({ interests: ["nope"], "work-style": ["nope"], "weekly-hours": [] })).toEqual({
      interests: [],
      workStyle: null,
      codingComfort: null,
      currentKnowledge: null,
      weeklyHours: null,
      budget: null,
    });
  });
});

describe("toggleOption", () => {
  const multi = { multiple: true, max: 2, exclusiveId: "unsure" };

  it("replaces the choice on single-select questions", () => {
    expect(toggleOption(["a"], "b", { multiple: false, max: 1 })).toEqual(["b"]);
  });

  it("adds, removes and caps multiple choices", () => {
    expect(toggleOption([], "a", multi)).toEqual(["a"]);
    expect(toggleOption(["a"], "b", multi)).toEqual(["a", "b"]);
    expect(toggleOption(["a", "b"], "a", multi)).toEqual(["b"]);
    expect(toggleOption(["a", "b"], "c", multi)).toEqual(["a", "b"]);
  });

  it("keeps Unsure on its own", () => {
    expect(toggleOption(["a", "b"], "unsure", multi)).toEqual(["unsure"]);
    expect(toggleOption(["unsure"], "a", multi)).toEqual(["a"]);
  });
});

/* ---------- Quiz ---------- */

describe("DiscoveryFlow", () => {
  it("starts on question 1 with a labelled group and a progress bar", () => {
    renderWithState(<DiscoveryFlow />);
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("Question 1 of 6");
    expect(screen.getByRole("group", { name: "What sounds most interesting to you?" })).toBeTruthy();
    expect(screen.getByRole("progressbar", { name: "Quiz progress" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Back" })).toBeNull();
  });

  it("limits interests to two and keeps Unsure on its own", () => {
    renderWithState(<DiscoveryFlow />);
    pick("Investigating alerts");
    pick("Finding weaknesses");

    expect(option("Policies and risk").disabled).toBe(true);

    pick("Unsure");
    expect(option("Unsure").checked).toBe(true);
    expect(option("Investigating alerts").checked).toBe(false);
  });

  it("needs a choice for Next, but allows skipping", () => {
    renderWithState(<DiscoveryFlow />);
    expect((screen.getByRole("button", { name: "Next" }) as HTMLButtonElement).disabled).toBe(true);
    click("Skip this question");
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("Question 2 of 6");
  });

  it("moves focus to the new question and lets the learner go back", () => {
    renderWithState(<DiscoveryFlow />);
    pick("Investigating alerts");
    click("Next");

    expect(document.activeElement?.textContent).toBe("Question 2 of 6");
    click("Back");
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("Question 1 of 6");
    expect(option("Investigating alerts").checked).toBe(true);
  });

  it("suggests paths with reasons, and saves the answers and the chosen role", () => {
    const { saves } = renderWithState(<DiscoveryFlow />);

    pick("Investigating alerts");
    pick("Tracking adversaries");
    click("Next");
    pick("Monitoring and responding");
    click("Next");
    click("Skip this question");
    click("Skip this question");
    click("Skip this question");
    click("Skip this question");

    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("Paths that may suit you");
    const cards = screen.getAllByRole("listitem").filter((item) => item.querySelector("h3"));
    expect(cards.map((card) => card.querySelector("h3")?.textContent)).toEqual([
      "SOC / Blue Team",
      "Digital forensics & incident response (DFIR)",
      "Cyber threat intelligence (CTI)",
    ]);
    expect(within(cards[0]).getByText(/You said you are interested in "Investigating alerts"/)).toBeTruthy();

    // Answers are saved when the quiz ends.
    expect(saves[saves.length - 1].quizAnswers?.interests).toEqual([
      "investigating-alerts",
      "tracking-adversaries",
    ]);

    const choose = screen.getByRole("link", { name: "Choose SOC / Blue Team" });
    expect(choose.getAttribute("href")).toBe("/cyberpath/roadmap/soc");
    fireEvent.click(choose);
    expect(saves[saves.length - 1].selectedRole).toBe("soc");
  });

  it("offers neutral examples when nothing pointed anywhere", () => {
    renderWithState(<DiscoveryFlow />);
    for (let index = 0; index < 6; index += 1) click("Skip this question");

    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("Three different paths to explore");
    expect(screen.getByText(/did not point to one direction yet/)).toBeTruthy();
    for (const title of ["SOC / Blue Team", "Governance, risk & compliance (GRC)", "Application security / DevSecOps"]) {
      expect(screen.getByRole("link", { name: `Preview the ${title} roadmap` })).toBeTruthy();
    }
    expect(screen.queryByRole("link", { name: /^Choose / })).toBeNull();
  });

  it("can be retaken", () => {
    renderWithState(<DiscoveryFlow />);
    for (let index = 0; index < 6; index += 1) click("Skip this question");
    click("Retake the quiz");
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("Question 1 of 6");
  });

  it("is the whole page's content under one main heading", () => {
    renderWithState(<DiscoverPage />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  });
});

/* ---------- Explore ---------- */

describe("ExplorePage", () => {
  it("lists all eight careers, each with its own roadmap link", () => {
    render(<ExplorePage />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);

    const links = screen.getAllByRole("link", { name: /roadmap$/ });
    expect(links).toHaveLength(8);
    expect(new Set(links.map((link) => link.textContent)).size).toBe(8);
    expect(links.map((link) => link.getAttribute("href")).sort()).toEqual(
      ["appsec", "cloud", "cti", "dfir", "grc", "malware", "soc", "vapt"].map((slug) => `/cyberpath/roadmap/${slug}`),
    );
  });

  it("links to the quiz for undecided learners", () => {
    render(<ExplorePage />);
    expect(screen.getByRole("link", { name: "Not sure? Take the short quiz" }).getAttribute("href")).toBe("/cyberpath/discover");
  });
});

/* ---------- Roadmap ---------- */

describe("RoadmapView", () => {
  it("shows the foundation then the role's stages, each with an anchor", () => {
    const { container } = renderWithState(<RoadmapView roleId="soc" />);
    const ids = [...container.querySelectorAll("ol > li")].map((item) => item.id);
    expect(ids).toEqual([...FOUNDATION, "soc-b1", "soc-b2", "soc-b3", "soc-b4"]);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("SOC / Blue Team roadmap");
  });

  it("sends only static content from the server, with placeholders for progress", () => {
    const html = renderOnServer(<RoadmapView roleId="soc" />, savedState({ completedNodeIds: ["found-f1"] }));
    expect(html).toContain("Digital literacy");
    expect(html).toContain("node-controls-placeholder");
    expect(html).not.toContain('type="checkbox"');
    expect(html).not.toContain("% complete");
  });

  it("marks the first topic as recommended and moves on when it is ticked", () => {
    const { saves } = renderWithState(<RoadmapView roleId="soc" />);
    expect(screen.getByText("Recommended next")).toBeTruthy();
    expect(screen.getByText("0% complete, about 120 hours left")).toBeTruthy();

    fireEvent.click(screen.getByLabelText("Mark Digital literacy as complete"));

    expect(saves[saves.length - 1].completedNodeIds).toEqual(["found-f1"]);
    expect(screen.getByText("7% complete, about 112 hours left")).toBeTruthy();
    const next = screen.getByLabelText("Mark Networking as complete").closest("li");
    expect(within(next as HTMLElement).getByText("Recommended next")).toBeTruthy();
  });

  it("shows saved progress", () => {
    renderWithState(<RoadmapView roleId="soc" />, savedState({ completedNodeIds: FOUNDATION }));
    expect((screen.getByLabelText("Mark Digital literacy as complete") as HTMLInputElement).checked).toBe(true);
    expect(screen.getByText("55% complete, about 54 hours left")).toBeTruthy();
  });

  it("lets the learner choose the path, then confirms it", () => {
    const { saves } = renderWithState(<RoadmapView roleId="vapt" />);
    click("Make this my path");
    expect(saves[saves.length - 1].selectedRole).toBe("vapt");
    expect(screen.getByText("This is your chosen path.")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Make this my path" })).toBeNull();
  });

  it("opens learning resources safely in a new tab", () => {
    renderWithState(<RoadmapView roleId="soc" />);
    const link = screen.getAllByRole("link", { name: /Skills for All/ })[0];
    expect(link.getAttribute("href")).toBe("https://skillsforall.com/");
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toBe("noopener noreferrer");
    expect(link.textContent).toContain("(opens in a new tab)");
  });
});

describe("roadmap route", () => {
  it("is generated for exactly the eight roles, and nothing else", () => {
    expect(generateStaticParams().map((entry) => entry.role).sort()).toEqual(
      ["appsec", "cloud", "cti", "dfir", "grc", "malware", "soc", "vapt"],
    );

  });

  it("renders a known role", async () => {
    const page = await RoadmapPage({ params: Promise.resolve({ role: "cloud" }) });
    renderWithState(page);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Cloud security roadmap");
  });

  it("answers 404 for an unknown role", async () => {
    await expect(RoadmapPage({ params: Promise.resolve({ role: "hacker" }) })).rejects.toThrow("NEXT_NOT_FOUND");
  });
});

describe("RoadmapIndexRedirect", () => {
  it("opens the chosen role's roadmap", () => {
    renderWithState(<RoadmapIndexRedirect />, savedState({ selectedRole: "dfir" }));
    expect(nav.replace).toHaveBeenCalledWith("/cyberpath/roadmap/dfir");
  });

  it("helps a new learner choose a path instead", () => {
    renderWithState(<RoadmapIndexRedirect />);
    expect(nav.replace).not.toHaveBeenCalled();
    expect(screen.getByRole("link", { name: "Find my career path" }).getAttribute("href")).toBe("/cyberpath/discover");
    expect(screen.getByRole("link", { name: "Explore all careers" }).getAttribute("href")).toBe("/cyberpath/explore");
  });

  it("does not redirect or choose anything while loading", () => {
    const html = renderOnServer(<RoadmapIndexRedirect />, savedState({ selectedRole: "dfir" }));
    expect(html).toContain("Opening your roadmap");
    expect(html).not.toContain("Find my career path");
    expect(nav.replace).not.toHaveBeenCalled();
  });
});