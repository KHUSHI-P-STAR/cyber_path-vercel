import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync(new URL("../../src/app/globals.css", import.meta.url), "utf8");

type Tokens = Record<string, string>;

function readBlock(pattern: RegExp): Tokens {
  const match = css.match(pattern);
  if (!match) throw new Error(`CSS block not found: ${String(pattern)}`);
  return Object.fromEntries(
    [...match[1].matchAll(/--([a-z-]+):\s*(#[0-9a-fA-F]{6});/g)].map((entry) => [entry[1], entry[2].toLowerCase()]),
  );
}

const light = readBlock(/:root\s*\{([^}]*)\}/);
const dark = readBlock(/:root\[data-theme="dark"\]\s*\{([^}]*)\}/);
const deviceDark = readBlock(/:root:not\(\[data-theme\]\)\s*\{([^}]*)\}/);

/* WCAG 2.x contrast ratio */
function luminance(hex: string): number {
  const value = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(value >> 16) & 255, (value >> 8) & 255, value & 255].map((channel) => {
    const c = channel / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [lighter, darker] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (lighter + 0.05) / (darker + 0.05);
}

const TOKEN_NAMES = [
  "canvas",
  "surface",
  "fg",
  "muted",
  "border",
  "border-strong",
  "accent",
  "accent-hover",
  "accent-fg",
  "accent-text",
  "focus",
];

describe.each([
  ["light", light],
  ["dark", dark],
] as const)("%s theme", (_name, theme) => {
  it("defines every token", () => {
    expect(Object.keys(theme).sort()).toEqual([...TOKEN_NAMES].sort());
  });

  it("makes body text readable (4.5:1) on the page and on cards", () => {
    expect(contrast(theme.fg, theme.canvas)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(theme.fg, theme.surface)).toBeGreaterThanOrEqual(4.5);
  });

  it("makes muted text readable (4.5:1) on the page and on cards", () => {
    expect(contrast(theme.muted, theme.canvas)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(theme.muted, theme.surface)).toBeGreaterThanOrEqual(4.5);
  });

  it("makes button text readable (4.5:1), including on hover", () => {
    expect(contrast(theme["accent-fg"], theme.accent)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(theme["accent-fg"], theme["accent-hover"])).toBeGreaterThanOrEqual(4.5);
  });

  it("makes accent-coloured text readable (4.5:1) on the page and on cards", () => {
    expect(contrast(theme["accent-text"], theme.canvas)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(theme["accent-text"], theme.surface)).toBeGreaterThanOrEqual(4.5);
  });

  it("makes control borders and the focus ring visible (3:1)", () => {
    for (const background of [theme.canvas, theme.surface]) {
      expect(contrast(theme["border-strong"], background)).toBeGreaterThanOrEqual(3);
      expect(contrast(theme.focus, background)).toBeGreaterThanOrEqual(3);
    }
  });
});

describe("provisional brand colours", () => {
  it("uses the brief's dark tokens", () => {
    expect(dark.canvas).toBe("#111318");
    expect(dark.surface).toBe("#1b1f27");
    expect(dark.fg).toBe("#edeff3");
    expect(dark.accent).toBe("#dc2626");
  });

  it("uses the brief's light tokens", () => {
    expect(light.canvas).toBe("#f7f8fa");
    expect(light.surface).toBe("#ffffff");
    expect(light.fg).toBe("#17202a");
    expect(light.accent).toBe("#b91c1c");
  });
});

describe("no-JavaScript fallback", () => {
  it("matches the dark theme exactly, so the two cannot drift apart", () => {
    expect(deviceDark).toEqual(dark);
  });
});

describe("global rules", () => {
  it("shows a clear focus outline", () => {
    expect(css).toMatch(/:focus-visible\s*\{[^}]*outline:\s*3px solid var\(--focus\)/);
  });

  it("respects reduced motion", () => {
    expect(css).toMatch(/prefers-reduced-motion:\s*reduce/);
  });

  it("has print styles", () => {
    expect(css).toMatch(/@media print/);
  });

  it("maps every token into the Tailwind theme", () => {
    for (const name of ["canvas", "surface", "fg", "muted", "line", "line-strong", "accent", "accent-hover", "accent-fg", "accent-text"]) {
      expect(css).toContain(`--color-${name}:`);
    }
  });
});