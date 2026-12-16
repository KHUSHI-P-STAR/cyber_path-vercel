import type { PortfolioProject } from "@/app/types/content";

/** The project that shows your skills. On paper, each item gets a box to tick. */
export function PortfolioChecklist({ portfolio }: { portfolio: PortfolioProject }) {
  return (
    <section aria-labelledby="portfolio-title" className="break-inside-avoid">
      <h2 id="portfolio-title" className="text-2xl font-semibold">
        Portfolio project
      </h2>
      <h3 className="mt-2 text-lg font-semibold">{portfolio.title}</h3>
      <p className="mt-1 max-w-2xl text-muted">{portfolio.description}</p>

      <h3 className="mt-4 font-semibold">Checklist</h3>
      <ul className="mt-2 list-disc space-y-1 pl-5 print:list-none print:pl-0">
        {portfolio.checklist.map((item) => (
          <li key={item} className="print:flex print:items-start print:gap-2">
            <span aria-hidden="true" className="mt-1 hidden size-4 shrink-0 border border-line-strong print:inline-block" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm text-muted print:hidden">
        Print this plan to tick the boxes on paper, or keep your own notes as you go.
      </p>
    </section>
  );
}