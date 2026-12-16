import type { Resource } from "@/app/types/content";
import type { FirstSevenDays } from "@/app/types/plan";
import { formatMinutes } from "@/lib/format";

interface FirstSevenDaysSectionProps {
  firstSevenDays: FirstSevenDays;
  resources: readonly Resource[];
}

/** Week one, spread over seven days. Day 7 is always a rest day. */
export function FirstSevenDaysSection({ firstSevenDays, resources }: FirstSevenDaysSectionProps) {
  const resourceById = new Map(resources.map((resource) => [resource.id, resource]));

  return (
    <section aria-labelledby="first-seven-title" className="break-inside-avoid">
      <h2 id="first-seven-title" className="text-2xl font-semibold">
        Your first 7 days
      </h2>
      <p className="mt-2 max-w-2xl text-muted">
        A gentle start: short sessions with rest days between them. About{" "}
        {formatMinutes(firstSevenDays.totalMinutes)} in total.
      </p>

      <ol className="mt-4 grid gap-3 md:grid-cols-2">
        {firstSevenDays.days.map((day) => (
          <li key={day.dayNumber} className="rounded-xl border border-line bg-surface p-4">
            <h3 className="font-semibold">
              Day {day.dayNumber}
              {day.tasks.length > 0 ? (
                <span className="font-normal text-muted"> · {formatMinutes(day.totalMinutes)}</span>
              ) : null}
            </h3>

            {day.tasks.length === 0 ? (
              <p className="mt-1 text-muted">Rest day. Time away helps things sink in.</p>
            ) : (
              <ul className="mt-2 space-y-2">
                {day.tasks.map((task) => (
                  <li key={task.id}>
                    <p>
                      {task.title}
                      <span className="text-muted"> · {formatMinutes(task.minutes)}</span>
                    </p>
                    {task.resourceIds.length > 0 ? (
                      <ul className="mt-1 space-y-0.5 text-sm">
                        {task.resourceIds.map((id) => {
                          const resource = resourceById.get(id);
                          if (!resource) return null;
                          return (
                            <li key={id}>
                              <a
                                href={resource.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-semibold text-accent-text underline"
                              >
                                {resource.title}
                                <span className="sr-only"> (opens in a new tab)</span>
                              </a>
                            </li>
                          );
                        })}
                      </ul>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}