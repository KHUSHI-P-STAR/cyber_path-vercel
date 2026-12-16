// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AppShell } from "@/components/layout/AppShell";
import { ContinueLearningButton } from "@/components/layout/ContinueLearningButton";
import { FinishSaveButton } from "@/components/layout/FinishSaveButton";
import { MobileNav } from "@/components/layout/MobileNav";
import { Sidebar } from "@/components/layout/Sidebar";
import { StorageNotices } from "@/components/layout/StorageNotices";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { ThemeSync } from "@/components/providers/ThemeSync";
import { UserStateProvider } from "@/components/providers/UserStateProvider";
import { useUserState } from "@/hooks/useUserState";
import { renderOnServer, renderWithState, savedState, fakeAdapter } from "./helpers/userState";

const nav = vi.hoisted(() => ({ pathname: "/cyberpath" }));

vi.mock("next/navigation", () => ({ usePathname: () => nav.pathname }));
vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: { href: string; children: ReactNode } & Record<string, unknown>) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

const FOUNDATION = ["found-f1", "found-f2", "found-f3", "found-f4", "found-f5", "found-f6"];
const ALL_SOC = [...FOUNDATION, "soc-b1", "soc-b2", "soc-b3", "soc-b4"];

beforeEach(() => {
  nav.pathname = "/cyberpath";
});

afterEach(() => {
  cleanup();
  document.documentElement.removeAttribute("data-theme");
});

const href = (name: string | RegExp) => screen.getByRole("link", { name }).getAttribute("href");

/* ---------- Sidebar ---------- */

describe("Sidebar", () => {
  it("lists the five navigation links in a labelled landmark", () => {
    renderWithState(<Sidebar />);
    const main = screen.getByRole("navigation", { name: "Main" });
    const links = within(main).getAllByRole("link");

    expect(links.map((link) => link.textContent)).toEqual([
      "Discover",
      "Explore",
      "My roadmap",
      "My plan",
      "Resources",
    ]);
    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "/cyberpath/discover",
      "/cyberpath/explore",
      "/cyberpath/roadmap",
      "/cyberpath/plan",
      "/cyberpath/plan#resources",
    ]);
  });

  it("marks the current page, and only that one", () => {
    nav.pathname = "/cyberpath/explore";
    renderWithState(<Sidebar />);

    expect(screen.getByRole("link", { name: "Explore" }).getAttribute("aria-current")).toBe("page");
    for (const name of ["Discover", "My roadmap", "My plan", "Resources"]) {
      expect(screen.getByRole("link", { name }).hasAttribute("aria-current")).toBe(false);
    }
  });

  it("keeps My roadmap current on a role's roadmap page", () => {
    nav.pathname = "/cyberpath/roadmap/soc";
    renderWithState(<Sidebar />, savedState({ selectedRole: "soc" }));
    expect(screen.getByRole("link", { name: "My roadmap" }).getAttribute("aria-current")).toBe("page");
  });

  it("opens the chosen role's roadmap once saved state has loaded", () => {
    renderWithState(<Sidebar />, savedState({ selectedRole: "vapt" }));
    expect(href("My roadmap")).toBe("/cyberpath/roadmap/vapt");
  });

  it("includes the persistent actions", () => {
    renderWithState(<Sidebar />);
    expect(screen.getByRole("link", { name: "Find my career path" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Finish & save plan" })).toBeTruthy();
    expect(screen.getByRole("button", { name: /Theme/ })).toBeTruthy();
  });
});

/* ---------- Mobile navigation ---------- */

describe("MobileNav", () => {
  const menuButton = () => screen.getByRole("button", { name: "Menu" });

  it("starts closed", () => {
    renderWithState(<MobileNav />);
    expect(menuButton().getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("navigation", { name: "Main" })).toBeNull();
  });

  it("opens and closes with the menu button", () => {
    renderWithState(<MobileNav />);

    fireEvent.click(menuButton());
    expect(menuButton().getAttribute("aria-expanded")).toBe("true");
    expect(within(screen.getByRole("navigation", { name: "Main" })).getAllByRole("link")).toHaveLength(5);

    fireEvent.click(menuButton());
    expect(menuButton().getAttribute("aria-expanded")).toBe("false");
  });

  it("links the button to the menu it controls", () => {
    renderWithState(<MobileNav />);
    fireEvent.click(menuButton());
    const id = menuButton().getAttribute("aria-controls");
    expect(document.getElementById(id as string)).toBeTruthy();
  });

  it("closes on Escape and returns focus to the menu button", () => {
    renderWithState(<MobileNav />);
    fireEvent.click(menuButton());

    fireEvent.keyDown(screen.getByRole("link", { name: "Discover" }), { key: "Escape" });

    expect(menuButton().getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(menuButton());
  });

  it("closes when a link is chosen", () => {
    renderWithState(<MobileNav />);
    fireEvent.click(menuButton());
    fireEvent.click(screen.getByRole("link", { name: "My plan" }));
    expect(menuButton().getAttribute("aria-expanded")).toBe("false");
  });

  it("closes when the page changes", () => {
    const { adapter } = fakeAdapter();
    // A new element each time, so React re-renders the way it does when the real route changes.
    const tree = () => (
      <UserStateProvider storage={adapter}>
        <MobileNav />
      </UserStateProvider>
    );
    const { rerender } = render(tree());

    fireEvent.click(menuButton());
    expect(menuButton().getAttribute("aria-expanded")).toBe("true");

    nav.pathname = "/cyberpath/explore";
    rerender(tree());

    expect(menuButton().getAttribute("aria-expanded")).toBe("false");
  });

  it("keeps Continue learning in the bar, with a short label and a full accessible name", () => {
    renderWithState(<MobileNav />, savedState({ selectedRole: "soc" }));
    const link = screen.getByRole("link", { name: "Continue learning" });
    expect(link.textContent).toBe("Continue");
  });
});

/* ---------- Continue learning ---------- */

describe("ContinueLearningButton", () => {
  it("shows only a placeholder while saved state is loading", () => {
    const html = renderOnServer(<ContinueLearningButton />, savedState({ selectedRole: "soc" }));
    expect(html).toContain("continue-placeholder");
    expect(html).not.toContain("Continue learning");
    expect(html).not.toContain("<a");
  });

  it("offers the quiz to a new learner", () => {
    renderWithState(<ContinueLearningButton />);
    expect(href("Find my career path")).toBe("/cyberpath/discover");
  });

  it("opens the next topic for a returning learner", () => {
    renderWithState(<ContinueLearningButton />, savedState({ selectedRole: "soc", completedNodeIds: ["found-f1"] }));
    expect(href("Continue learning")).toBe("/cyberpath/roadmap/soc#found-f2");
    expect(screen.getByText("Next: Networking")).toBeTruthy();
  });

  it("moves on to the role's own stages after the foundation", () => {
    renderWithState(<ContinueLearningButton />, savedState({ selectedRole: "soc", completedNodeIds: FOUNDATION }));
    expect(href("Continue learning")).toBe("/cyberpath/roadmap/soc#soc-b1");
    expect(screen.getByText("Next: Telemetry")).toBeTruthy();
  });

  it("points to the plan when everything is finished", () => {
    renderWithState(<ContinueLearningButton />, savedState({ selectedRole: "soc", completedNodeIds: ALL_SOC }));
    expect(href("View my plan")).toBe("/cyberpath/plan");
    expect(screen.getByText("You have finished every stage.")).toBeTruthy();
  });

  it("updates when the learner completes a topic", () => {
    function CompleteFirstTopic() {
      const { dispatch } = useUserState();
      return (
        <button onClick={() => dispatch({ type: "set-node-completed", nodeId: "found-f1", completed: true })}>
          complete first topic
        </button>
      );
    }

    renderWithState(
      <>
        <ContinueLearningButton />
        <CompleteFirstTopic />
      </>,
      savedState({ selectedRole: "soc" }),
    );
    expect(href("Continue learning")).toBe("/cyberpath/roadmap/soc#found-f1");

    fireEvent.click(screen.getByRole("button", { name: "complete first topic" }));
    expect(href("Continue learning")).toBe("/cyberpath/roadmap/soc#found-f2");
  });
});

/* ---------- Finish and save ---------- */

describe("FinishSaveButton", () => {
  it("opens the plan page", () => {
    renderWithState(<FinishSaveButton />);
    expect(href("Finish & save plan")).toBe("/cyberpath/plan");
  });

  it("says progress is saved automatically when storage works", () => {
    renderWithState(<FinishSaveButton />);
    expect(screen.getByText("Progress is saved automatically on this device.")).toBeTruthy();
  });

  it("says so when the browser cannot save", () => {
    renderWithState(<FinishSaveButton />, { kind: "unavailable" }, { mode: "memory-only" });
    expect(screen.getByText(/cannot save your progress/)).toBeTruthy();
  });

  it("says nothing while loading", () => {
    const html = renderOnServer(<FinishSaveButton />);
    expect(html).not.toContain("saved automatically");
    expect(html).not.toContain("cannot save");
  });
});

/* ---------- Notices ---------- */

describe("StorageNotices", () => {
  it("shows nothing when everything is fine", () => {
    const { container } = renderWithState(<StorageNotices />, savedState({ selectedRole: "soc" }));
    expect(container.textContent).toBe("");
  });

  it("shows nothing while loading", () => {
    expect(renderOnServer(<StorageNotices />, { kind: "corrupt", reason: "invalid-json" })).toBe("");
  });

  it("warns when progress cannot be saved", () => {
    renderWithState(<StorageNotices />, { kind: "unavailable" }, { mode: "memory-only" });
    const notice = screen.getByRole("status");
    expect(notice.textContent).toContain("Your progress cannot be saved here.");
    expect(notice.textContent).toContain("export your plan");
  });

  it("explains a fresh start after unreadable saved data, and can be dismissed", () => {
    renderWithState(<StorageNotices />, { kind: "corrupt", reason: "invalid-json" });
    expect(screen.getByRole("status").textContent).toContain("We could not read your saved progress.");

    fireEvent.click(screen.getByRole("button", { name: "Dismiss this message" }));
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("does not let the memory-only warning be dismissed", () => {
    renderWithState(<StorageNotices />, { kind: "unavailable" }, { mode: "memory-only" });
    expect(screen.queryByRole("button", { name: /Dismiss/ })).toBeNull();
  });

  it("shows both notices together when both apply", () => {
    renderWithState(<StorageNotices />, { kind: "corrupt", reason: "invalid-shape" }, { mode: "memory-only" });
    expect(screen.getAllByRole("status")).toHaveLength(2);
  });
});

/* ---------- Theme ---------- */

function stubMatchMedia(initialDark: boolean) {
  const listeners = new Set<() => void>();
  let dark = initialDark;
  const query = {
    get matches() {
      return dark;
    },
    addEventListener: (_type: string, listener: () => void) => void listeners.add(listener),
    removeEventListener: (_type: string, listener: () => void) => void listeners.delete(listener),
  };
  window.matchMedia = (() => query) as unknown as typeof window.matchMedia;
  return {
    setDark(value: boolean) {
      dark = value;
      act(() => listeners.forEach((listener) => listener()));
    },
    listenerCount: () => listeners.size,
  };
}

describe("ThemeToggle", () => {
  it("is disabled while loading", () => {
    const html = renderOnServer(<ThemeToggle />);
    expect(html).toContain("disabled");
    expect(html).toContain(">Theme<");
  });

  it("shows the saved theme", () => {
    renderWithState(<ThemeToggle />, savedState({ theme: "dark" }));
    expect(screen.getByRole("button", { name: "Theme: Dark" })).toBeTruthy();
  });

  it("cycles System, Light, Dark and back, and announces each change", () => {
    const { saves } = renderWithState(<ThemeToggle />);
    const button = () => screen.getByRole("button", { name: /^Theme:/ });

    expect(button().textContent).toBe("Theme: System");

    fireEvent.click(button());
    expect(button().textContent).toBe("Theme: Light");
    expect(screen.getByRole("status").textContent).toBe("Theme set to Light.");

    fireEvent.click(button());
    expect(button().textContent).toBe("Theme: Dark");

    fireEvent.click(button());
    expect(button().textContent).toBe("Theme: System");

    expect(saves.map((state) => state.theme)).toEqual(["light", "dark", "system"]);
  });

  it("says nothing until the learner changes the theme", () => {
    renderWithState(<ThemeToggle />);
    expect(screen.getByRole("status").textContent).toBe("");
  });
});

describe("ThemeSync", () => {
  it("applies the saved theme", () => {
    stubMatchMedia(false);
    renderWithState(<ThemeSync />, savedState({ theme: "dark" }));
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
  });

  it("lets an explicit theme override the device", () => {
    stubMatchMedia(true);
    document.documentElement.setAttribute("data-theme", "dark");
    renderWithState(<ThemeSync />, savedState({ theme: "light" }));
    expect(document.documentElement.getAttribute("data-theme")).toBe("light");
  });

  it("follows the device in system mode, including later changes", () => {
    const media = stubMatchMedia(true);
    renderWithState(<ThemeSync />, savedState({ theme: "system" }));
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");

    media.setDark(false);
    expect(document.documentElement.getAttribute("data-theme")).toBe("light");
  });

  it("stops listening to the device once an explicit theme is chosen", () => {
    const media = stubMatchMedia(false);
    function Controls() {
      return <ThemeToggle />;
    }
    renderWithState(
      <>
        <ThemeSync />
        <Controls />
      </>,
    );
    expect(media.listenerCount()).toBe(1);

    fireEvent.click(screen.getByRole("button", { name: /^Theme:/ }));
    expect(media.listenerCount()).toBe(0);
    expect(document.documentElement.getAttribute("data-theme")).toBe("light");
  });

  it("does not crash where matchMedia is missing", () => {
    // @ts-expect-error simulating an old browser
    window.matchMedia = undefined;
    expect(() => renderWithState(<ThemeSync />, savedState({ theme: "dark" }))).not.toThrow();
  });
});

/* ---------- App shell ---------- */

describe("AppShell", () => {
  it("has a skip link, one main landmark and a footer", () => {
    renderWithState(
      <AppShell>
        <p>Page content</p>
      </AppShell>,
    );

    expect(screen.getByRole("link", { name: "Skip to main content" }).getAttribute("href")).toBe("#main-content");
    expect(screen.getAllByRole("main")).toHaveLength(1);
    expect(screen.getByRole("main").id).toBe("main-content");
    expect(screen.getByRole("contentinfo").textContent).toContain("does not promise a job, a salary or exam success");
  });

  it("puts the page inside main", () => {
    renderWithState(
      <AppShell>
        <p>Page content</p>
      </AppShell>,
    );
    expect(within(screen.getByRole("main")).getByText("Page content")).toBeTruthy();
  });

  it("makes main focusable by the skip link without adding it to the tab order", () => {
    renderWithState(
      <AppShell>
        <p>Page content</p>
      </AppShell>,
    );
    expect(screen.getByRole("main").getAttribute("tabindex")).toBe("-1");
  });
});