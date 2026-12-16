import type { ExportReadiness } from "@/app/types/plan";

/** Help with applying for a first role. Suggestions only: nothing here promises a job or an exam result. */
export function ReadinessSection({ readiness }: { readiness: ExportReadiness }) {
  return (
    <section aria-labelledby="readiness-title">
      <h2 id="readiness-title" className="text-2xl font-semibold">
        Getting ready to apply
      </h2>

      <div className="mt-4 grid gap-4 md:grid-cols-3">
        <div className="break-inside-avoid rounded-xl border border-line bg-surface p-4">
          <h3 className="font-semibold">Skills for your CV</h3>
          <p className="mt-1 text-sm text-muted">List only what you have really practised.</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
            {readiness.cvSkills.map((skill) => (
              <li key={skill}>{skill}</li>
            ))}
          </ul>
        </div>

        <div className="break-inside-avoid rounded-xl border border-line bg-surface p-4">
          <h3 className="font-semibold">Interview practice</h3>
          <p className="mt-1 text-sm text-muted">Practise answering these out loud.</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
            {readiness.interviewPrompts.map((prompt) => (
              <li key={prompt}>{prompt}</li>
            ))}
          </ul>
        </div>

        <div className="break-inside-avoid rounded-xl border border-line bg-surface p-4">
          <h3 className="font-semibold">Job titles to search for</h3>
          <p className="mt-1 text-sm text-muted">Good starting words for entry-level roles.</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
            {readiness.jobSearchTerms.map((term) => (
              <li key={term}>{term}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}