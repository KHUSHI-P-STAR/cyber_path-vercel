import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CAREER_SLUGS } from "@/app/types/content";
import { RoadmapView } from "@/components/roadmap/RoadmapView";
import { getRole } from "@/lib/content/selectors";

interface RoadmapPageProps {
  params: Promise<{ role: string }>;
}



export function generateStaticParams(): { role: string }[] {
  return CAREER_SLUGS.map((role) => ({ role }));
}

export async function generateMetadata({ params }: RoadmapPageProps): Promise<Metadata> {
  const { role } = await params;
  const data = getRole(role);
  return data
    ? { title: `${data.title} roadmap`, description: data.summary }
    : { title: "Roadmap not found" };
}

export default async function RoadmapPage({ params }: RoadmapPageProps) {
  const { role } = await params;
  const data = getRole(role);
  if (!data) notFound();

  return <RoadmapView roleId={data.id} />;
}