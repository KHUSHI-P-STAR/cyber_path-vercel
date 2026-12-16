// @vitest-environment jsdom
import { cleanup, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import CyberPathHomePage, { metadata } from "@/app/cyberpath/page";
import { RoadmapEntryCard } from "@/components/landing/RoadmapEntryCard";
import { renderOnServer, renderWithState, savedState } from "./helpers/userState";

vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: { href: string; children: ReactNode } & Record<string, unknown>) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

afterEach(cleanup);

const FOUNDATION = ["found-f1", "found-f2", "found-f3", "found-f4", "found-f5", "found-f6"];
const ALL_SOC = [...FOUNDATION, "soc-b1", "soc-b2", "soc-b3", "soc-b4"];

function headingLevels(root: ParentNode): number[] {
  return [...root.querySelectorAll("h1, h2, h3, h4, h5, h6")].map((heading) => Number(heading.tagName[1]));
}

describe("landing page content", () => {
  it("has one main heading", () => {
    renderWithState(<CyberPathHomePage />);
    const h1 = screen.getAllByRole("heading", { level: 1 });
    expect(h1).toHaveLength(1);
    expect(h1[0].textContent).toBe("Find your first step in cybersecurity");
  });

  it("never skips a heading level", () => {
    const { container } = renderWithState(<CyberPathHomePage />);
    const levels = headingLevels(container);
    expect(levels[0]).toBe(1);
    levels.forEach((level, index) => {
      if (index > 0) expect(level - levels[index - 1]).toBeLessThanOrEqual(1);
    });
  });

  it("explains cybersecurity in plain, everyday terms", () => {
    renderWithState(<CyberPathHomePage />);
    expect(screen.getByText(/like locking your front door/)).toBeTruthy();
    expect(screen.getByText(/You do not need any experience to begin/)).toBeTruthy();
  });

  it("offers the quiz and the explorer as the two main actions", () => {
    renderWithState(<CyberPathHomePage />);

    for (const link of screen.getAllByRole("link", { name: "Find my career path" })) {
      expect(link.getAttribute("href")).toBe("/cyberpath/discover");
    }
    for (const link of screen.getAllByRole("link", { name: "Explore all careers" })) {
      expect(link.getAttribute("href")).toBe("/cyberpath/explore");
    }
  });

  it("states the time, the question count, and that no account is needed", () => {
    renderWithState(<CyberPathHomePage />);
    const note = screen.getByText(/About 3 minutes, 6 short questions/);
    expect(note.textContent).toContain("you can skip any of them");
    expect(note.textContent).toContain("There is no account and no email");
    expect(note.textContent).toContain("stay on this device");
  });

  it("shows four everyday examples, each with its related paths", () => {
    renderWithState(<CyberPathHomePage />);
    const section = screen.getByRole("region", { name: "Cybersecurity in everyday life" });
    const items = within(section).getAllByRole("listitem");

    expect(items).toHaveLength(4);
    expect(items[0].textContent).toContain("SOC / Blue Team, Cyber threat intelligence (CTI)");
    expect(items[3].textContent).toContain("Cloud security, Governance, risk & compliance (GRC)");
  });

  it("covers every career path in the examples", () => {
    renderWithState(<CyberPathHomePage />);
    const section = screen.getByRole("region", { name: "Cybersecurity in everyday life" });
    for (const title of [
      "SOC / Blue Team",
      "Ethical hacking / VAPT",
      "Digital forensics & incident response (DFIR)",
      "Cloud security",
      "Governance, risk & compliance (GRC)",
      "Malware analysis",
      "Application security / DevSecOps",
      "Cyber threat intelligence (CTI)",
    ]) {
      expect(section.textContent).toContain(title);
    }
  });

  it("explains the three steps in order", () => {
    renderWithState(<CyberPathHomePage />);
    const section = screen.getByRole("region", { name: "How it works" });
    const steps = within(section).getAllByRole("listitem");
    expect(steps.map((step) => step.querySelector("h3")?.textContent)).toEqual([
      "Discover",
      "Follow a roadmap",
      "Make a plan",
    ]);
  });

  it("has page metadata", () => {
    expect(metadata.title).toBe("Find your first step in cybersecurity");
    expect(String(metadata.description)).toContain("no account");
  });

  it("makes no promises about jobs, pay or exam results", () => {
    const { container } = renderWithState(<CyberPathHomePage />);
    expect(container.textContent).not.toMatch(/guarantee|salary|you will get a job|get hired/i);
  });
});

describe("no flash for returning learners", () => {
  const returning = savedState({ selectedRole: "soc", completedNodeIds: ["found-f1"] });

  it("sends only neutral content from the server", () => {
    const html = renderOnServer(<CyberPathHomePage />, returning);

    expect(html).toContain("roadmap-card-placeholder");
    expect(html).not.toContain("Your roadmap: ");
    expect(html).not.toContain("% complete");
    expect(html).not.toContain("Continue learning");
  });

  it("shows the same page for everyone before saved state loads", () => {
    const first = renderOnServer(<CyberPathHomePage />, returning);
    const second = renderOnServer(<CyberPathHomePage />, { kind: "empty" });
    expect(first).toBe(second);
  });

  it("includes the static content in the server HTML", () => {
    const html = renderOnServer(<CyberPathHomePage />);
    expect(html).toContain("Find your first step in cybersecurity");
    expect(html).toContain("Cybersecurity in everyday life");
  });
});

describe("RoadmapEntryCard", () => {
  it("is a busy placeholder of fixed size while loading", () => {
    const html = renderOnServer(<RoadmapEntryCard />);
    expect(html).toContain('aria-busy="true"');
    expect(html).toContain("min-h-64");
    expect(html).toContain("Loading your roadmap");
  });

  it("invites a new learner to choose a path first", () => {
    renderWithState(<RoadmapEntryCard />);
    expect(screen.getByRole("heading", { level: 3, name: "Your roadmap" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Find my career path" }).getAttribute("href")).toBe("/cyberpath/discover");
    expect(screen.queryByRole("progressbar")).toBeNull();
  });

  it("shows progress and the next topic for a returning learner", () => {
    renderWithState(<RoadmapEntryCard />, savedState({ selectedRole: "soc", completedNodeIds: ["found-f1"] }));

    expect(screen.getByRole("heading", { level: 3 }).textContent).toBe("Your roadmap: SOC / Blue Team");
    expect(screen.getByText("7% complete, about 112 hours left")).toBeTruthy();
    expect(screen.getByText("Next: Networking")).toBeTruthy();

    const bar = screen.getByRole("progressbar", { name: "SOC / Blue Team roadmap progress" });
    expect(bar.getAttribute("aria-valuenow")).toBe("7");
    expect(bar.getAttribute("aria-valuemin")).toBe("0");
    expect(bar.getAttribute("aria-valuemax")).toBe("100");

    expect(screen.getByRole("link", { name: "Continue learning" }).getAttribute("href")).toBe(
      "/cyberpath/roadmap/soc#found-f2",
    );
  });

  it("starts a learner who chose a role but has not begun at the first topic", () => {
    renderWithState(<RoadmapEntryCard />, savedState({ selectedRole: "cloud" }));
    expect(screen.getByText("0% complete, about 120 hours left")).toBeTruthy();
    expect(screen.getByText("Next: Digital literacy")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Continue learning" }).getAttribute("href")).toBe(
      "/cyberpath/roadmap/cloud#found-f1",
    );
  });

  it("shows the finished state and points to the plan", () => {
    renderWithState(<RoadmapEntryCard />, savedState({ selectedRole: "soc", completedNodeIds: ALL_SOC }));

    expect(screen.getByText("100% complete")).toBeTruthy();
    expect(screen.getByText("You have finished every stage.")).toBeTruthy();
    expect(screen.getByRole("link", { name: "View my plan" }).getAttribute("href")).toBe("/cyberpath/plan");
  });

  it("does not show 100% until everything is done", () => {
    const almost = ALL_SOC.slice(0, -1);
    renderWithState(<RoadmapEntryCard />, savedState({ selectedRole: "soc", completedNodeIds: almost }));
    expect(screen.queryByText(/^100% complete/)).toBeNull();
  });
});