
import type { Resource } from "@/app/types/content";
import { COST_LABEL, DIFFICULTY_LABEL } from "@/lib/content/labels";

/** Learning resources for the topics still to do. This is where the "Resources" link opens. */
export function ResourcesSection({ resources }: { resources: readonly Resource[] }) {
  return (
    <section id="resources" aria-labelledby="resources-title" className="scroll-mt-24">
      <h2 id="resources-title" className="text-2xl font-semibold">
        Learning resources
      </h2>
      <p className="mt-2 max-w-2xl text-muted">
        Everything for the topics you have left, without repeats. Your budget choice decides which ones
        are shown.
      </p>

      {resources.length === 0 ? (
        <p className="mt-4 text-muted">There are no resources to show, because every topic is complete.</p>
      ) : (
        <ul className="mt-4 grid gap-3 md:grid-cols-2">
          {resources.map((resource) => (
            <li key={resource.id} className="break-inside-avoid rounded-xl border border-line bg-surface p-4">
              <a
                href={resource.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-accent-text underline"
              >
                {resource.title}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              <p className="mt-1 text-sm text-muted">
                {resource.provider} · {COST_LABEL[resource.costType]} · {DIFFICULTY_LABEL[resource.level]}
              </p>
              <p className="hidden text-sm print:block">{resource.url}</p>
              <p className="mt-1 text-xs text-muted">Link checked on {resource.lastReviewed}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
