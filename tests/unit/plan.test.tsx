// @vitest-environment jsdom
import { cleanup, fireEvent, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import PlanPage, { metadata } from "@/app/cyberpath/plan/page";
import { PlanView } from "@/components/plan/PlanView";
import { createDefaultUserState } from "@/lib/storage/defaultState";
import { renderOnServer, renderWithState, savedState } from "../helpers/userState";

vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: { href: string; children: ReactNode } & Record<string, unknown>) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

const FOUNDATION = ["found-f1", "found-f2", "found-f3", "found-f4", "found-f5", "found-f6"];
const ALL_SOC = [...FOUNDATION, "soc-b1", "soc-b2", "soc-b3", "soc-b4"];
const soc = (overrides = {}) => savedState({ selectedRole: "soc", ...overrides });

const scrollIntoView = vi.fn();

beforeEach(() => {
  scrollIntoView.mockClear();
  Element.prototype.scrollIntoView = scrollIntoView;
  window.print = vi.fn();
  window.location.hash = "";
});

afterEach(cleanup);

const section = (name: string) => screen.getByRole("region", { name });
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const h2s = () => screen.getAllByRole("heading", { level: 2 }).map((heading) => heading.textContent);

/* ---------- Loading and empty ---------- */

describe("before saved state has loaded", () => {
  it("sends only a placeholder from the server", () => {
    const html = renderOnServer(<PlanView />, soc());
    expect(html).toContain("plan-placeholder");
    expect(html).toContain("Loading your plan");
    expect(html).not.toContain("Week 1");
    expect(html).not.toContain("Your plan:");
    expect(html).not.toContain("Choose a career path first");
  });
});

describe("a learner with no path yet", () => {
  it("is invited to choose one, and nothing else is built", () => {
    renderWithState(<PlanView />);

    expect(screen.getByRole("heading", { level: 2, name: "Choose a career path first" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Find my career path" }).getAttribute("href")).toBe("/cyberpath/discover");
    expect(screen.getByRole("link", { name: "Explore all careers" }).getAttribute("href")).toBe("/cyberpath/explore");
    expect(screen.queryByRole("heading", { name: "Week by week" })).toBeNull();
    expect(screen.queryByRole("heading", { name: "Your first 7 days" })).toBeNull();
  });

  it("can still start over", () => {
    renderWithState(<PlanView />);
    expect(screen.getByRole("button", { name: "Reset everything" })).toBeTruthy();
  });
});

/* ---------- The plan ---------- */

describe("a plan for the SOC path", () => {
  it("has every section, in order", () => {
    renderWithState(<PlanView />, soc());
    expect(h2s()).toEqual([
      "Your plan: SOC / Blue Team",
      "Your first 7 days",
      "Week by week",
      "Learning resources",
      "Optional certifications",
      "Portfolio project",
      "Getting ready to apply",
      "Print or save as PDF",
      "Start over",
    ]);
  });

  it("summarises the time needed, rounded up, as guidance", () => {
    renderWithState(<PlanView />, soc());
    expect(screen.getByText("About 24 weeks at 5 hours a week, with 120 hours still to go.")).toBeTruthy();
    expect(screen.getByText(/planning estimates, not guarantees/)).toBeTruthy();
    expect(screen.getByRole("progressbar", { name: "SOC / Blue Team roadmap progress" }).getAttribute("aria-valuenow")).toBe("0");
  });

  it("links back to the roadmap and to the other careers", () => {
    renderWithState(<PlanView />, soc());
    expect(screen.getByRole("link", { name: "Back to my roadmap" }).getAttribute("href")).toBe("/cyberpath/roadmap/soc");
    expect(screen.getByRole("link", { name: "Change my path" }).getAttribute("href")).toBe("/cyberpath/explore");
  });

  it("describes storage honestly", () => {
    renderWithState(<PlanView />, soc());
    expect(screen.getByText("Your progress is saved automatically on this device.")).toBeTruthy();
  });

  it("says so when the browser cannot save", () => {
    renderWithState(<PlanView />, soc(), { mode: "memory-only" });
    expect(screen.getByText(/This browser cannot save your progress/)).toBeTruthy();
  });

  it("has a version for paper that names the path and settings", () => {
    renderWithState(<PlanView />, soc());
    expect(screen.getByText(/Plan for SOC \/ Blue Team\. Created \d{4}-\d{2}-\d{2}\. 5 hours a week\. Free resources only\./)).toBeTruthy();
  });
});

describe("first 7 days", () => {
  it("lists seven days, with day 7 as a rest day", () => {
    renderWithState(<PlanView />, soc());
    const first = section("Your first 7 days");
    const days = within(first).getAllByRole("heading", { level: 3 });

    expect(days).toHaveLength(7);
    expect(days.map((day) => day.textContent?.split(" ·")[0])).toEqual([
      "Day 1", "Day 2", "Day 3", "Day 4", "Day 5", "Day 6", "Day 7",
    ]);
    expect(days[6].parentElement?.textContent).toContain("Rest day");
  });

  it("starts with the first topic and links its resources safely", () => {
    renderWithState(<PlanView />, soc());
    const first = section("Your first 7 days");

    expect(within(first).getAllByText(/Learn: Digital literacy/).length).toBeGreaterThan(0);
    const link = within(first).getAllByRole("link", { name: /Skills for All/ })[0];
    expect(link.getAttribute("href")).toBe("https://skillsforall.com/");
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toBe("noopener noreferrer");
  });

  it("follows the hours chosen", () => {
    renderWithState(<PlanView />, soc({ weeklyHours: 10 }));
    expect(within(section("Your first 7 days")).getByText(/About 10 h in total/)).toBeTruthy();
  });
});

describe("week by week", () => {
  const weekHeadings = () => within(section("Week by week")).getAllByRole("heading", { level: 3 });

  it("includes every week, and shows the first four until asked", () => {
    renderWithState(<PlanView />, soc());
    const weeks = weekHeadings().map((heading) => heading.closest("li") as HTMLElement);

    expect(weeks).toHaveLength(24);
    expect(weeks.slice(0, 4).every((week) => !week.className.includes("hidden"))).toBe(true);
    expect(weeks.slice(4).every((week) => week.className.includes("hidden"))).toBe(true);
    expect(screen.getByRole("button", { name: "Show all 24 weeks" }).getAttribute("aria-expanded")).toBe("false");
  });

  it("can show and hide the later weeks, but always prints them", () => {
    renderWithState(<PlanView />, soc());
    click("Show all 24 weeks");

    const weeks = weekHeadings().map((heading) => heading.closest("li") as HTMLElement);
    expect(weeks.every((week) => !week.className.includes("hidden"))).toBe(true);
    expect(screen.getByRole("button", { name: "Show fewer weeks" }).getAttribute("aria-expanded")).toBe("true");

    click("Show fewer weeks");
    expect((weekHeadings()[4].closest("li") as HTMLElement).className).toContain("hidden print:block");
  });

  it("splits big topics, adds reflection, and totals each week", () => {
    renderWithState(<PlanView />, soc());
    const [weekOne, weekTwo] = weekHeadings().map((heading) => heading.closest("li") as HTMLElement);

    expect(weekOne.textContent).toContain("Week 1 · 5 hours");
    expect(weekOne.textContent).toContain("Learn: Digital literacy · 4 hours · part 1 of 2");
    expect(weekOne.textContent).toContain("Weekly reflection · 1 hour");
    expect(weekTwo.textContent).toContain("part 2 of 2");
  });

  it("is hidden when the roadmap is complete", () => {
    renderWithState(<PlanView />, soc({ completedNodeIds: ALL_SOC }));
    expect(screen.queryByRole("region", { name: "Week by week" })).toBeNull();
    expect(screen.queryByRole("region", { name: "Your first 7 days" })).toBeNull();
    expect(screen.getByText("You have finished every topic on this roadmap.")).toBeTruthy();
    expect(screen.getByText(/every topic is complete/)).toBeTruthy();
  });
});

describe("settings", () => {
  it("rebuilds the plan when the weekly hours change, and saves the choice", () => {
    const { saves } = renderWithState(<PlanView />, soc());
    fireEvent.click(screen.getByLabelText("10 hours a week"));

    expect(screen.getByText("About 12 weeks at 10 hours a week, with 120 hours still to go.")).toBeTruthy();
    expect(saves[saves.length - 1].weeklyHours).toBe(10);
  });

  it("saves the budget choice", () => {
    const { saves } = renderWithState(<PlanView />, soc());
    expect((screen.getByLabelText("Free resources only") as HTMLInputElement).checked).toBe(true);

    fireEvent.click(screen.getByLabelText("Open to paid options"));
    expect(saves[saves.length - 1].budgetPreference).toBe("open-to-paid");
  });

  it("takes saved progress into account", () => {
    renderWithState(<PlanView />, soc({ completedNodeIds: FOUNDATION }));
    expect(screen.getByText("About 11 weeks at 5 hours a week, with 54 hours still to go.")).toBeTruthy();
    expect(screen.getByText(/6 of 10 topics done/)).toBeTruthy();
  });
});

describe("resources", () => {
  it("lists resources for the topics still to do, once each", () => {
    renderWithState(<PlanView />, soc());
    const resources = section("Learning resources");
    const links = within(resources).getAllByRole("link");

    expect(links.length).toBeGreaterThan(5);
    expect(links.every((link) => (link.getAttribute("href") ?? "").startsWith("https://"))).toBe(true);
    const names = links.map((link) => link.textContent);
    expect(new Set(names).size).toBe(names.length);
  });

  it("leaves out resources that only belong to finished topics", () => {
    renderWithState(<PlanView />, soc({ completedNodeIds: FOUNDATION }));
    const resources = section("Learning resources");
    expect(within(resources).queryByText(/Skills for All/)).toBeNull();
    expect(within(resources).getByText(/Wazuh documentation/)).toBeTruthy();
  });

  it("is the target of the Resources link", () => {
    renderWithState(<PlanView />, soc());
    expect(section("Learning resources").id).toBe("resources");
  });

  it("scrolls to #resources once the plan has appeared", () => {
    window.location.hash = "#resources";
    renderWithState(<PlanView />, soc());
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
    expect((scrollIntoView.mock.contexts[0] as HTMLElement).id).toBe("resources");
  });

  it("does not scroll when there is no hash", () => {
    renderWithState(<PlanView />, soc());
    expect(scrollIntoView).not.toHaveBeenCalled();
  });
});

describe("certifications", () => {
  it("lists the path's credentials as optional, with official pages", () => {
    renderWithState(<PlanView />, soc());
    const certs = section("Optional certifications");

    expect(within(certs).getByText(/You do not need a certification to start/)).toBeTruthy();
    expect(within(certs).getAllByRole("heading", { level: 3 }).map((heading) => heading.textContent)).toEqual([
      "Security+",
      "Blue Team Level 1 (BTL1)",
      "Security Operations Analyst Associate (SC-200)",
    ]);

    const official = within(certs).getByRole("link", { name: /Official page for Security\+/ });
    expect(official.getAttribute("href")).toBe("https://www.comptia.org/certifications/security");
    expect(official.getAttribute("rel")).toBe("noopener noreferrer");
  });

  it("never states a price", () => {
    renderWithState(<PlanView />, soc());
    expect(section("Optional certifications").textContent).not.toMatch(/[$£€₹]\s?\d/);
  });
});

describe("portfolio and readiness", () => {
  it("shows the project and its checklist", () => {
    renderWithState(<PlanView />, soc());
    const portfolio = section("Portfolio project");
    expect(within(portfolio).getByRole("heading", { level: 3, name: "Synthetic incident investigation" })).toBeTruthy();
    expect(within(portfolio).getAllByRole("listitem")).toHaveLength(4);
  });

  it("shows CV skills, interview prompts and job titles", () => {
    renderWithState(<PlanView />, soc());
    const readiness = section("Getting ready to apply");
    const columns = within(readiness).getAllByRole("list");

    expect(within(readiness).getAllByRole("heading", { level: 3 }).map((heading) => heading.textContent)).toEqual([
      "Skills for your CV",
      "Interview practice",
      "Job titles to search for",
    ]);
    expect(columns.map((list) => within(list).getAllByRole("listitem").length)).toEqual([7, 5, 5]);
  });
});

/* ---------- Print ---------- */

describe("print and PDF", () => {
  it("opens the print window", () => {
    renderWithState(<PlanView />, soc());
    click("Print or save as PDF");
    expect(window.print).toHaveBeenCalledTimes(1);
  });

  it("names the saved file while printing, then restores the page title", () => {
    document.title = "My plan | CyberPath";
    renderWithState(<PlanView />, soc());

    window.dispatchEvent(new Event("beforeprint"));
    expect(document.title).toMatch(/^cyberpath-plan-soc-\d{4}-\d{2}-\d{2}$/);

    window.dispatchEvent(new Event("afterprint"));
    expect(document.title).toBe("My plan | CyberPath");
  });

  it("stops listening when the page is left", () => {
    document.title = "My plan | CyberPath";
    const view = renderWithState(<PlanView />, soc());
    view.unmount();

    window.dispatchEvent(new Event("beforeprint"));
    expect(document.title).toBe("My plan | CyberPath");
  });

  it("hides the controls on paper", () => {
    renderWithState(<PlanView />, soc());
    for (const name of ["Print or save as PDF", "Start over"]) {
      expect(section(name).className).toContain("print:hidden");
    }
  });
});

/* ---------- Reset ---------- */

describe("start over", () => {
  const progress = () => soc({ completedNodeIds: ["found-f1", "found-f2"], weeklyHours: 10, theme: "dark" });

  it("asks first, and does nothing if cancelled", () => {
    const { saves } = renderWithState(<PlanView />, progress());
    click("Clear my progress");

    expect(screen.getByRole("alertdialog", { name: "Clear your progress?" })).toBeTruthy();
    click("Cancel");

    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(saves).toHaveLength(0);
    expect(screen.getByText(/2 of 10 topics done/)).toBeTruthy();
  });

  it("clears progress only, keeping the path and settings", () => {
    const { saves } = renderWithState(<PlanView />, progress());
    click("Clear my progress");
    click("Yes, clear my progress");

    const last = saves[saves.length - 1];
    expect(last).toMatchObject({ completedNodeIds: [], selectedRole: "soc", weeklyHours: 10, theme: "dark" });
    expect(screen.getByRole("status").textContent).toBe("Your progress has been cleared.");
    expect(document.activeElement).toBe(screen.getByRole("status"));
    expect(screen.getByText(/0 of 10 topics done/)).toBeTruthy();
  });

  it("resets everything, and says so even though the plan has gone", () => {
    const { saves } = renderWithState(<PlanView />, progress());
    click("Reset everything");
    expect(screen.getByRole("alertdialog", { name: "Reset everything?" })).toBeTruthy();
    click("Yes, reset everything");

    expect(saves[saves.length - 1]).toEqual(createDefaultUserState());
    expect(screen.getByRole("status").textContent).toBe("Everything has been reset. You are starting fresh.");
    expect(screen.getByRole("heading", { level: 2, name: "Choose a career path first" })).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByRole("status"));
  });

  it("can be cancelled with Escape, returning focus to the button", () => {
    renderWithState(<PlanView />, progress());
    const button = screen.getByRole("button", { name: "Reset everything" });
    button.focus();
    fireEvent.click(button);

    fireEvent.keyDown(screen.getByRole("button", { name: "Cancel" }), { key: "Escape" });

    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(document.activeElement).toBe(button);
  });

  it("explains in plain words what each choice removes", () => {
    renderWithState(<PlanView />, progress());
    click("Clear my progress");
    expect(screen.getByText(/Your chosen path and settings stay as they are/)).toBeTruthy();
    click("Cancel");

    click("Reset everything");
    expect(screen.getByText(/your chosen path, quiz answers, progress and settings/)).toBeTruthy();
  });
});

/* ---------- Page ---------- */

describe("PlanPage", () => {
  it("has page metadata and one main heading", () => {
    renderWithState(<PlanPage />, soc());
    expect(metadata.title).toBe("My plan");
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("My plan");
  });

  it("never skips a heading level", () => {
    const { container } = renderWithState(<PlanPage />, soc());
    const levels = [...container.querySelectorAll("h1, h2, h3, h4")].map((heading) => Number(heading.tagName[1]));
    levels.forEach((level, index) => {
      if (index > 0) expect(level - levels[index - 1]).toBeLessThanOrEqual(1);
    });
  });

  it("makes no promises about jobs, pay or exam results", () => {
    const { container } = renderWithState(<PlanPage />, soc());
    expect(container.textContent).not.toMatch(/guarantee(d)? (a )?(job|salary|pass)|you will (get|earn)/i);
  });
});