"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState, type KeyboardEvent } from "react";
import { useUserState } from "@/hooks/useUserState";
import { getNavItems, isNavItemActive } from "@/lib/navigation";
import { buttonClasses } from "@/components/ui/buttonStyles";
import { ContinueLearningButton } from "./ContinueLearningButton";
import { FinishSaveButton } from "./FinishSaveButton";
import { ThemeToggle } from "./ThemeToggle";
import { Wordmark } from "./Wordmark";

/** Compact navigation for narrow screens: a top bar with Continue learning and a menu. */
export function MobileNav() {
  const pathname = usePathname();
  const { state } = useUserState();
  const menuButton = useRef<HTMLButtonElement>(null);

  // The menu is open only for the page it was opened on, so moving to another page closes it.
  const [openOnPath, setOpenOnPath] = useState<string | null>(null);
  const open = openOnPath === pathname;

  const items = getNavItems(state.selectedRole);

  function close(): void {
    setOpenOnPath(null);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLElement>): void {
    if (event.key === "Escape" && open) {
      close();
      menuButton.current?.focus();
    }
  }

  return (
    <header
      className="sticky top-0 z-30 border-b border-line bg-surface lg:hidden print:hidden"
      onKeyDown={handleKeyDown}
    >
      <div className="flex items-center gap-2 px-4 py-2">
        <Wordmark />
        <div className="ml-auto flex items-center gap-2">
          <ContinueLearningButton compact />
          <button
            ref={menuButton}
            type="button"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpenOnPath(open ? null : pathname)}
            className={buttonClasses("secondary")}
          >
            Menu
          </button>
        </div>
      </div>

      {open ? (
        <div id="mobile-menu" className="space-y-4 border-t border-line px-4 py-4">
          <nav aria-label="Main">
            <ul className="space-y-1">
              {items.map((item) => {
                const active = isNavItemActive(item, pathname);
                return (
                  <li key={item.key}>
                    <Link
                      href={item.href}
                      onClick={close}
                      aria-current={active ? "page" : undefined}
                      className={`flex min-h-11 items-center rounded-md border-l-4 px-3 py-2 hover:bg-canvas ${
                        active ? "border-accent bg-canvas font-semibold" : "border-transparent"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <FinishSaveButton />
          <ThemeToggle />
        </div>
      ) : null}
    </header>
  );
}