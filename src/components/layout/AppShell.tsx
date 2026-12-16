"use client";

import type { ReactNode } from "react";
import { Footer } from "./Footer";
import { MobileNav } from "./MobileNav";
import { Sidebar } from "./Sidebar";
import { StorageNotices } from "./StorageNotices";

/**
 * The frame around every CyberPath page: a skip link, the sidebar on large screens,
 * a compact header on small screens, saving notices, the page, and a footer.
 */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh lg:flex">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-accent focus:px-4 focus:py-3 focus:text-accent-fg"
      >
        Skip to main content
      </a>

      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <MobileNav />
        <StorageNotices />
        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 focus:outline-none sm:px-6 lg:px-10"
        >
          {children}
        </main>
        <Footer />
      </div>
    </div>
  );
}