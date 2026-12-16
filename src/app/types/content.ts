/** The 8 career paths. Also used as the [role] route param. */
export const CAREER_SLUGS = [
  "soc",
  "dfir",
  "vapt",
  "appsec",
  "malware",
  "cloud",
  "grc",
  "cti",
] as const;

export type CareerSlug = (typeof CAREER_SLUGS)[number];

export function isCareerSlug(value: string): value is CareerSlug {
  return (CAREER_SLUGS as readonly string[]).includes(value);
}

/* ---------- Shared primitives ---------- */

export type NodeId = string; // e.g. "found-f1", "vapt-a1", "malware-f1" (globally unique)
export type ResourceId = string;
export type CertificationId = string;

export type Difficulty = "beginner" | "intermediate" | "advanced";
export type CostType = "free" | "paid" | "mixed";
export type CodingLevel = "low" | "low-to-moderate" | "moderate" | "high";

/** ISO date string, e.g. "2026-12-04". */
export type ISODate = string;

/* ---------- Resource ---------- */

export interface Resource {
  id: ResourceId;
  title: string;
  provider: string;
  /** Must be an https:// URL. */
  url: string;
  costType: CostType;
  level: Difficulty;
  lastReviewed: ISODate;
  accessibilityNotes?: string;
}

/* ---------- Certification ---------- */

export type CertificationOptionality =
  | "optional"
  | "later-career"
  | "employer-requested";

export interface Certification {
  id: CertificationId;
  name: string;
  issuer: string;
  /** Must be an https:// URL pointing to the official issuer page. */
  officialUrl: string;
  level: Difficulty;
  optionality: CertificationOptionality;
  experienceNotes?: string;
  /** Never hardcode unverified prices; describe cost qualitatively. */
  costNotes?: string;
  lastReviewed: ISODate;
}

/* ---------- Roadmap node (stage / topic) ---------- */

export type NodeScope = CareerSlug | "shared";

export interface RoadmapNode {
  id: NodeId;
  /** "shared" for foundation nodes; otherwise the owning career. */
  roleId: NodeScope;
  title: string;
  description: string;
  /** IDs of nodes that must come before this one. Must exist and form no cycle. */
  prerequisites: NodeId[];
  difficulty: Difficulty;
  estimatedHours: number;
  outcomes: string[];
  resources: ResourceId[];
  /** Safe practice task (authorised, isolated or synthetic/public data only). */
  practice: string;
  /** Evidence that the learner has completed this node. */
  completionCriteria: string[];
}

/* ---------- Role ---------- */

export interface PortfolioProject {
  title: string;
  description: string;
  checklist: string[];
}

export interface Role {
  id: CareerSlug;
  title: string;
  summary: string;
  dailyTasks: string[];
  codingLevel: CodingLevel;
  /** Typical entry routes, e.g. "IT support", "SOC trainee". */
  entryRoles: string[];
  /** Role-specific node IDs in order (shared foundation is added separately). */
  stageIds: NodeId[];
  certifications: CertificationId[];
  portfolio: PortfolioProject;
  tags: string[];
}
