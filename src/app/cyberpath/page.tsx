import type { Metadata } from "next";
import Link from "next/link";
import { RoadmapEntryCard } from "@/components/landing/RoadmapEntryCard";
import { buttonClasses } from "@/components/ui/buttonStyles";
import { ROUTES } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Find your first step in cybersecurity",
  description:
    "Start learning cybersecurity with plain-language guides, role roadmaps, and a study plan—with no account and no email required.",
};

interface EverydayExample {
  title: string;
  description: string;
  relatedPaths: string;
}

const EVERYDAY_EXAMPLES: EverydayExample[] = [
  {
    title: "Spotting unusual activity on a home or office network",
    description:
      "Just like noticing an unlocked window or strange footsteps outside, monitoring alerts and investigating suspicious signs helps catch trouble early.",
    relatedPaths: "SOC / Blue Team, Cyber threat intelligence (CTI)",
  },
  {
    title: "Testing locks before someone else tries to break in",
    description:
      "Checking systems for weak spots with permission—similar to testing whether a door latch actually holds—helps teams fix issues before they are misused.",
    relatedPaths: "Ethical hacking / VAPT, Application security / DevSecOps",
  },
  {
    title: "Checking what happened after an incident",
    description:
      "Tracing clues, preserving evidence, and understanding how an issue unfolded is like piecing together a timeline after something goes wrong.",
    relatedPaths: "Digital forensics & incident response (DFIR), Malware analysis",
  },
  {
    title: "Setting clear rules and protecting shared spaces",
    description:
      "Agreeing on clear ground rules and keeping shared cloud spaces tidy helps everyone work safely without stepping on one another's toes.",
    relatedPaths: "Cloud security, Governance, risk & compliance (GRC)",
  },
];

interface HowItWorksStep {
  title: string;
  description: string;
}

const HOW_IT_WORKS_STEPS: HowItWorksStep[] = [
  {
    title: "Discover",
    description:
      "Answer a few short questions or browse different roles to see what kinds of problems each area focuses on.",
  },
  {
    title: "Follow a roadmap",
    description:
      "Move step by step through foundational topics and role-specific stages at your own pace without needing prior experience.",
  },
  {
    title: "Make a plan",
    description:
      "Set your weekly hours and preferences so you have a clear, realistic next step whenever you sit down to learn.",
  },
];

export default function CyberPathHomePage() {
  return (
    <div className="mx-auto max-w-5xl space-y-12 px-4 py-8 sm:px-6">
      <section aria-labelledby="hero-heading" className="grid gap-8 lg:grid-cols-3 lg:items-start">
        <div className="space-y-4 lg:col-span-2">
          <h1 id="hero-heading" className="text-3xl font-bold tracking-tight sm:text-4xl">
            Find your first step in cybersecurity
          </h1>

          <p className="text-base leading-relaxed text-muted">
            At its core, cybersecurity is like locking your front door: it is about protecting
            everyday systems, accounts, and information from avoidable harm. You do not need any
            experience to begin.
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <Link href={ROUTES.discover} className={buttonClasses("primary")}>
              Find my career path
            </Link>
            <Link href={ROUTES.explore} className={buttonClasses("secondary")}>
              Explore all careers
            </Link>
          </div>

          <p className="text-sm text-muted">
            About 3 minutes, 6 short questions, and you can skip any of them. There is no account
            and no email needed, and your progress choices stay on this device.
          </p>
        </div>

        <div className="lg:col-span-1">
          <h2 className="sr-only">Your current roadmap</h2>
          <RoadmapEntryCard />
        </div>
      </section>

      <section aria-labelledby="everyday-examples-heading" className="space-y-4">
        <h2 id="everyday-examples-heading" className="text-2xl font-semibold tracking-tight">
          Cybersecurity in everyday life
        </h2>

        <ul className="grid gap-4 sm:grid-cols-2">
          {EVERYDAY_EXAMPLES.map((item) => (
            <li key={item.title} className="rounded-xl border border-line bg-surface p-5">
              <h3 className="text-lg font-semibold">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{item.description}</p>
              <p className="mt-3 text-sm font-medium">Related paths: {item.relatedPaths}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="how-it-works-heading" className="space-y-4">
        <h2 id="how-it-works-heading" className="text-2xl font-semibold tracking-tight">
          How it works
        </h2>

        <ol className="grid gap-4 sm:grid-cols-3">
          {HOW_IT_WORKS_STEPS.map((step) => (
            <li key={step.title} className="rounded-xl border border-line bg-surface p-5">
              <h3 className="text-lg font-semibold">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{step.description}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}