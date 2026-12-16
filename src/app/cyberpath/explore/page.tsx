import type { Metadata } from "next";
import Link from "next/link";
import { buttonClasses } from "@/components/ui/buttonStyles";
import { CODING_LEVEL_LABEL } from "@/lib/content/labels";
import { getAllRoles } from "@/lib/content/selectors";
import { ROUTES, roadmapPath } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Explore all careers",
  description:
    "Eight cybersecurity career paths in plain language: what the work involves, how much coding it needs, and where people often start.",
};

export default function ExplorePage() {
  const roles = getAllRoles();

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Explore all careers</h1>
        <p className="mt-2 max-w-2xl text-muted">
          Every path starts with the same foundation, then goes in its own direction. Open a roadmap to see
          the topics in order.
        </p>
        <Link href={ROUTES.discover} className={`${buttonClasses("secondary")} mt-4`}>
          Not sure? Take the short quiz
        </Link>
      </header>

      <ul className="grid gap-4 md:grid-cols-2">
        {roles.map((role) => (
          <li key={role.id} className="flex flex-col rounded-xl border border-line bg-surface p-5">
            <h2 className="text-xl font-semibold">{role.title}</h2>
            <p className="mt-2 text-muted">{role.summary}</p>

            <h3 className="mt-4 text-sm font-semibold">A typical day</h3>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-muted">
              {role.dailyTasks.slice(0, 3).map((task) => (
                <li key={task}>{task}</li>
              ))}
            </ul>

            <dl className="mt-4 space-y-1 text-sm">
              <div>
                <dt className="inline font-semibold">Coding: </dt>
                <dd className="inline">{CODING_LEVEL_LABEL[role.codingLevel]}</dd>
              </div>
              <div>
                <dt className="inline font-semibold">Where people often start: </dt>
                <dd className="inline">{role.entryRoles.join(", ")}</dd>
              </div>
            </dl>

            <Link href={roadmapPath(role.id)} className={`${buttonClasses("primary")} mt-auto`}>
              See the {role.title} roadmap
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}