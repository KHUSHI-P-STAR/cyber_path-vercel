import type { Metadata } from "next";
import { PlanView } from "@/components/plan/PlanView";

export const metadata: Metadata = {
  title: "My plan",
  description:
    "Your personal weekly study schedule, first seven days, optional certifications and portfolio checklist. Print it or save it as a PDF; nothing is uploaded.",
};

export default function PlanPage() {
  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">My plan</h1>
        <p className="mt-2 max-w-2xl text-muted print:hidden">
          A realistic schedule built from the path you chose and the time you have. Everything stays on
          this device.
        </p>
      </header>
      <PlanView />
    </div>
  );
}