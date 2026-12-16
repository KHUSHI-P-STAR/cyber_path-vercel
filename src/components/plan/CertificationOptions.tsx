import type { Certification } from "@/app/types/content";
import { DIFFICULTY_LABEL, OPTIONALITY_LABEL } from "@/lib/content/labels";

/** Optional credentials only. No certification is needed to start, and none is presented as required. */
export function CertificationOptions({ certifications }: { certifications: readonly Certification[] }) {
  return (
    <section aria-labelledby="certifications-title">
      <h2 id="certifications-title" className="text-2xl font-semibold">
        Optional certifications
      </h2>
      <p className="mt-2 max-w-2xl text-muted">
        You do not need a certification to start in cybersecurity. Learn first, and take an exam only if it
        fits your budget and the jobs you want. Names, fees and rules change, so always check the official
        page before you decide.
      </p>

      <ul className="mt-4 grid gap-3 md:grid-cols-2">
        {certifications.map((certification) => (
          <li
            key={certification.id}
            className="flex break-inside-avoid flex-col rounded-xl border border-line bg-surface p-4"
          >
            <h3 className="font-semibold">{certification.name}</h3>
            <p className="mt-1 text-sm text-muted">
              {certification.issuer} · {DIFFICULTY_LABEL[certification.level]} ·{" "}
              {OPTIONALITY_LABEL[certification.optionality]}
            </p>
            {certification.experienceNotes ? (
              <p className="mt-2 text-sm">{certification.experienceNotes}</p>
            ) : null}
            {certification.costNotes ? (
              <p className="mt-2 text-sm text-muted">{certification.costNotes}</p>
            ) : null}
            <p className="mt-3 text-sm">
              <a
                href={certification.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-accent-text underline"
              >
                Official page for {certification.name}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </p>
            <p className="hidden text-sm print:block">{certification.officialUrl}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}