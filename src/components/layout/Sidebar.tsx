"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useUserState } from "@/hooks/useUserState";
import { getNavItems, isNavItemActive } from "@/lib/navigation";
import { ContinueLearningButton } from "./ContinueLearningButton";
import { FinishSaveButton } from "./FinishSaveButton";
import { ThemeToggle } from "./ThemeToggle";
import { Wordmark } from "./Wordmark";

/** Desktop navigation, 240px wide. Hidden on narrow screens, where MobileNav takes over. */
export function Sidebar() {
  const pathname = usePathname();
  const { state } = useUserState();
  const items = getNavItems(state.selectedRole);

  return (
    <aside className="hidden w-60 shrink-0 border-r border-line bg-surface lg:block print:hidden">
      <div className="sticky top-0 flex h-dvh flex-col gap-6 overflow-y-auto p-4">
        <Wordmark />

        <nav aria-label="Main">
          <ul className="space-y-1">
            {items.map((item) => {
              const active = isNavItemActive(item, pathname);
              return (
                <li key={item.key}>
                  <Link
                    href={item.href}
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

        <div className="mt-auto space-y-4">
          <ContinueLearningButton />
          <FinishSaveButton />
          <ThemeToggle />
        </div>
      </div>
    </aside>
  );
}