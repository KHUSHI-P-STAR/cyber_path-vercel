import Link from "next/link";
import { ROUTES } from "@/lib/routes";

/** Text wordmark, used until approved RedKross logo files are supplied. */
export function Wordmark() {
  return (
    <Link href={ROUTES.home} className="flex flex-col rounded-md leading-tight">
      <span className="text-xl font-bold tracking-tight">
        Cyber<span className="text-accent-text">Path</span>
      </span>
      <span className="hidden text-xs text-muted sm:block">RedKross Research Foundation</span>
    </Link>
  );
}