import type { RoadmapNode } from "@/app/types/content";

/**
 * Application security / DevSecOps: junior AppSec engineer path (stages G1 to G4).
 * Starts after the shared foundation and runs in order.
 *
 * Safety: use only deliberately vulnerable training apps that run on your own
 * machine, and repositories you own. Never scan or test a system without
 * permission, and never put real secrets or real data in a repository.
 *
 * NOTE: the assignment gives no hours for these stages. The estimatedHours
 * below are placeholder planning estimates and must be reviewed with the content owner.
 */
export const appsecNodes: RoadmapNode[] = [
  {
    id: "appsec-g1",
    roleId: "appsec",
    title: "Software engineering",
    description:
      "Learn the engineering basics that security work builds on: Git, APIs, databases, automated tests and managing dependencies.",
    prerequisites: ["found-f6"],
    difficulty: "intermediate",
    estimatedHours: 20,
    outcomes: [
      "Use Git to track changes and work with branches",
      "Explain what an API is and make requests to one",
      "Describe how an application stores and reads data in a database",
      "Write simple automated tests",
      "Explain what dependencies are and why they need managing",
    ],
    resources: ["github-docs", "python-docs-tutorial"],
    practice:
      "Build a small local application with an API and a database, add a few automated tests, and keep it in a Git repository. Keep it on your own computer and put no real data or secrets in it.",
    completionCriteria: [
      "A working local app with an API and a database",
      "Automated tests and a Git history",
    ],
  },
  {
    id: "appsec-g2",
    roleId: "appsec",
    title: "Secure development",
    description:
      "Learn how to design and write code that resists attack: threat modelling, authentication, access control, input validation and handling secrets.",
    prerequisites: ["appsec-g1"],
    difficulty: "intermediate",
    estimatedHours: 18,
    outcomes: [
      "Draw a simple threat model for an application",
      "Explain how authentication and sessions should work",
      "Explain access control and why the checks belong on the server",
      "Validate input safely",
      "Keep secrets out of source code",
    ],
    resources: ["owasp-asvs", "owasp-cheat-sheets"],
    practice:
      "Take a deliberately vulnerable training app that you run locally. Write a short threat model, then find and fix several of its weaknesses, such as in authentication, access control or input handling.",
    completionCriteria: [
      "A short threat model for the training app",
      "Code fixes, with a note on each weakness you fixed",
    ],
  },
  {
    id: "appsec-g3",
    roleId: "appsec",
    title: "Security testing",
    description:
      "Learn the main kinds of automated security checks: static analysis (SAST) with a tool such as Semgrep, dynamic testing (DAST) with OWASP ZAP, and dependency and container scanning with a tool such as Trivy.",
    prerequisites: ["appsec-g2"],
    difficulty: "intermediate",
    estimatedHours: 16,
    outcomes: [
      "Explain the difference between SAST, DAST and dependency scanning",
      "Run a scan and read its results",
      "Tell a real finding from a false positive",
      "Rank findings by risk and decide what to fix first",
    ],
    resources: ["owasp-cheat-sheets", "owasp-wstg"],
    practice:
      "Scan a sample repository or training app that you own or that is meant for practice. Triage the findings: mark each as real or a false positive, rank the real ones and note the fix for each. Run dynamic tests only against an app running on your own machine.",
    completionCriteria: [
      "A triage list of scan findings with reasons",
      "A ranked fix plan",
    ],
  },
  {
    id: "appsec-g4",
    roleId: "appsec",
    title: "Secure delivery",
    description:
      "Learn how to build security into the way software is built and shipped: CI/CD checks, a software bill of materials (SBOM), fixing findings and secure default settings. GitHub Actions is a good place to practise.",
    prerequisites: ["appsec-g3"],
    difficulty: "intermediate",
    estimatedHours: 14,
    outcomes: [
      "Explain what CI/CD is and where security checks fit",
      "Explain what an SBOM is and why it helps",
      "Add automated security checks to a pipeline",
      "Set a security gate that blocks risky changes",
      "Choose secure default settings",
    ],
    resources: ["github-docs", "owasp-asvs"],
    practice:
      "Create a test pipeline for your demo app in your own repository, using GitHub Actions. Add automated security checks and a gate that fails the build on serious findings. Keep all secrets out of the repository and give the pipeline only the permissions it needs.",
    completionCriteria: [
      "A working pipeline with security checks and a gate",
      "A note on what each check does and what it blocks",
    ],
  },
];