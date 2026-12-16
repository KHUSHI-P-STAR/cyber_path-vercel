import type { Metadata } from "next";
import { DiscoveryFlow } from "@/components/discover/DiscoveryFlow";

export const metadata: Metadata = {
  title: "Find my career path",
  description:
    "A short quiz that suggests up to three cybersecurity career paths, with the reasons. Skip any question; your answers stay on your device.",
};

export default function DiscoverPage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Find my career path</h1>
        <p className="mt-2 max-w-2xl text-muted">
          A few short questions about what interests you and how you like to work. You can skip any of
          them, and nothing leaves this device.
        </p>
      </header>
      <DiscoveryFlow />
    </div>
  );
}