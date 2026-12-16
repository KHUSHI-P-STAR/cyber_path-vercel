// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { ThemePreference } from "@/app/types/user-state";
import { STORAGE_KEY } from "@/lib/storage/adapter";
import { THEME_INIT_SCRIPT } from "@/lib/theme/initScript";
import { NEXT_THEME, THEME_LABEL, resolveTheme } from "@/lib/theme/resolveTheme";

const PREFERENCES: ThemePreference[] = ["light", "dark", "system"];

function stubMatchMedia(dark: boolean) {
  window.matchMedia = (() => ({ matches: dark })) as unknown as typeof window.matchMedia;
}

function runScript() {
  new Function(THEME_INIT_SCRIPT)();
}

const appliedTheme = () => document.documentElement.getAttribute("data-theme");

describe("resolveTheme", () => {
  it("uses an explicit choice whatever the device prefers", () => {
    expect(resolveTheme("light", true)).toBe("light");
    expect(resolveTheme("dark", false)).toBe("dark");
  });

  it("follows the device in system mode", () => {
    expect(resolveTheme("system", true)).toBe("dark");
    expect(resolveTheme("system", false)).toBe("light");
  });
});

describe("theme button", () => {
  it("cycles through every theme and back to the start", () => {
    const seen: ThemePreference[] = [];
    let current: ThemePreference = "system";
    for (let step = 0; step < 3; step += 1) {
      current = NEXT_THEME[current];
      seen.push(current);
    }
    expect(seen).toEqual(["light", "dark", "system"]);
  });

  it("has a readable label for each theme", () => {
    expect(PREFERENCES.map((theme) => THEME_LABEL[theme])).toEqual(["Light", "Dark", "System"]);
  });
});

describe("head script", () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.removeAttribute("data-theme");
    stubMatchMedia(false);
  });

  afterEach(() => {
    window.localStorage.clear();
  });

  const store = (value: unknown) => window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value));

  it("follows the device when nothing is saved", () => {
    stubMatchMedia(true);
    runScript();
    expect(appliedTheme()).toBe("dark");

    stubMatchMedia(false);
    runScript();
    expect(appliedTheme()).toBe("light");
  });

  it("uses the saved theme before the page paints", () => {
    stubMatchMedia(false);
    store({ schemaVersion: 1, theme: "dark" });
    runScript();
    expect(appliedTheme()).toBe("dark");
  });

  it("lets an explicit light theme win over a dark device", () => {
    stubMatchMedia(true);
    store({ theme: "light" });
    runScript();
    expect(appliedTheme()).toBe("light");
  });

  it("follows the device when the saved theme is system", () => {
    stubMatchMedia(true);
    store({ theme: "system" });
    runScript();
    expect(appliedTheme()).toBe("dark");
  });

  it("ignores a saved theme it does not know", () => {
    stubMatchMedia(true);
    store({ theme: "blue" });
    runScript();
    expect(appliedTheme()).toBe("dark");
  });

  it("ignores saved data that is not JSON, and does not throw", () => {
    stubMatchMedia(true);
    window.localStorage.setItem(STORAGE_KEY, "{not json");
    expect(runScript).not.toThrow();
    expect(appliedTheme()).toBe("dark");
  });

  it("follows the device when storage is blocked", () => {
    stubMatchMedia(true);
    const original = Object.getOwnPropertyDescriptor(window, "localStorage") as PropertyDescriptor;
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      get() {
        throw new Error("blocked");
      },
    });

    try {
      expect(runScript).not.toThrow();
      expect(appliedTheme()).toBe("dark");
    } finally {
      Object.defineProperty(window, "localStorage", original);
    }
  });

  it("ignores saved data that is far too large", () => {
    stubMatchMedia(false);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ theme: "dark", pad: "x".repeat(200_000) }));
    runScript();
    expect(appliedTheme()).toBe("light");
  });

  it("does nothing, without throwing, when the browser has no matchMedia", () => {
    // @ts-expect-error simulating an old browser
    window.matchMedia = undefined;
    expect(runScript).not.toThrow();
    expect(appliedTheme()).toBeNull();
  });

  it("gives the same answer as resolveTheme for every combination", () => {
    for (const preference of PREFERENCES) {
      for (const dark of [true, false]) {
        document.documentElement.removeAttribute("data-theme");
        stubMatchMedia(dark);
        store({ theme: preference });
        runScript();
        expect(appliedTheme()).toBe(resolveTheme(preference, dark));
      }
    }
  });

  it("reads the same storage key the app saves to", () => {
    expect(THEME_INIT_SCRIPT).toContain(JSON.stringify(STORAGE_KEY));
  });
});