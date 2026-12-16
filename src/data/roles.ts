import type { Role } from "@/app/types/content";

/**
 * Role metadata for all eight career paths: soc, vapt, dfir, cloud, grc, malware,
 * appsec and cti.
 * validateContent reports a "role-missing" error for each role still to come.
 */
export const roles: Role[] = [
  {
    id: "soc",
    title: "SOC / Blue Team",
    summary:
      "A junior SOC analyst watches for security alerts, investigates what they mean, and passes serious problems to the right people.",
    dailyTasks: [
      "Monitor security alerts",
      "Investigate unusual events in logs",
      "Decide whether an alert is a real problem or a false alarm",
      "Escalate serious incidents to senior staff",
      "Write clear notes on what you found",
    ],
    codingLevel: "low-to-moderate",
    entryRoles: ["IT support", "NOC trainee", "SOC trainee"],
    stageIds: ["soc-b1", "soc-b2", "soc-b3", "soc-b4"],
    certifications: ["comptia-security-plus", "btl1", "microsoft-sc-200"],
    portfolio: {
      title: "Synthetic incident investigation",
      description:
        "Investigate a made-up security incident from start to finish and present what you found.",
      checklist: [
        "A dashboard built in your own lab (for example with Wazuh)",
        "Alert triage notes",
        "An incident timeline",
        "A short incident report with recommendations",
      ],
    },
    tags: ["blue-team", "monitoring", "investigation", "incident-response", "logs"],
  },
  {
    id: "vapt",
    title: "Ethical hacking / VAPT",
    summary:
      "A junior penetration tester carries out authorised security tests, confirms which weaknesses are real, and writes clear reports on how to fix them.",
    dailyTasks: [
      "Plan an authorised test with a clear scope",
      "Scan and test systems and applications within that scope",
      "Confirm whether a weakness is real",
      "Write a report with evidence and fix advice",
      "Retest after fixes are made",
    ],
    codingLevel: "moderate",
    entryRoles: ["IT support", "Junior security analyst", "Trainee tester"],
    stageIds: ["vapt-a1", "vapt-a2", "vapt-a3", "vapt-a4"],
    certifications: ["ejpt", "pnpt", "oscp-plus", "ceh"],
    portfolio: {
      title: "Authorised lab assessment",
      description:
        "Assess a deliberately vulnerable lab that you own and show how you reported and retested the issues.",
      checklist: [
        "A written scope and asset inventory",
        "Validated and prioritised findings",
        "A sanitised assessment report",
        "Remediation and retest evidence",
      ],
    },
    tags: ["red-team", "testing", "web-security", "reporting", "vulnerability-assessment"],
  },
  {
    id: "dfir",
    title: "Digital forensics & incident response (DFIR)",
    summary:
      "A DFIR analyst preserves digital evidence, reconstructs what happened during an incident, and documents the findings so others can trust them.",
    dailyTasks: [
      "Preserve evidence and record who handled it",
      "Examine disks, memory and logs",
      "Build a timeline of what happened",
      "Separate proven facts from hypotheses",
      "Write a case report that others can check",
    ],
    codingLevel: "moderate",
    entryRoles: ["SOC", "IT operations", "Forensic trainee"],
    stageIds: ["dfir-c1", "dfir-c2", "dfir-c3", "dfir-c4"],
    certifications: ["btl1", "giac-gcfe", "giac-gcfa"],
    portfolio: {
      title: "Forensic case report",
      description:
        "Investigate a public training image and report what you found, with proof that the evidence was not changed.",
      checklist: [
        "An evidence register with hash values",
        "A timeline of events",
        "A case report that separates facts, hypotheses and limitations",
      ],
    },
    tags: ["forensics", "evidence", "incident-response", "investigation", "reporting"],
  },
  {
    id: "cloud",
    title: "Cloud security",
    summary:
      "A cloud security analyst helps keep cloud accounts, workloads and settings safe by controlling access, checking configurations and watching for problems.",
    dailyTasks: [
      "Control who can access cloud resources",
      "Review cloud settings for risky configurations",
      "Check that data is encrypted and logs are kept",
      "Respond to cloud security alerts",
      "Automate secure setups with code",
    ],
    codingLevel: "moderate",
    entryRoles: ["Cloud support", "Systems administration", "Security operations"],
    stageIds: ["cloud-d1", "cloud-d2", "cloud-d3", "cloud-d4"],
    certifications: [
      "aws-cloud-practitioner",
      "microsoft-az-900",
      "aws-security-specialty",
      "microsoft-sc-500",
    ],
    portfolio: {
      title: "Secure cloud architecture and configuration review",
      description:
        "Design a secure cloud architecture and review a sample configuration, without creating any billable resources.",
      checklist: [
        "A secure architecture diagram",
        "A configuration review with risks and fixes",
        "A secure deployment plan",
      ],
    },
    tags: ["cloud", "iam", "configuration", "infrastructure-as-code", "monitoring"],
  },
  {
    id: "grc",
    title: "Governance, risk & compliance (GRC)",
    summary:
      "A GRC analyst helps an organisation understand its risks, document its controls and show that it follows its own rules and the law.",
    dailyTasks: [
      "Assess and record risks",
      "Document security controls and policies",
      "Collect evidence to support audits",
      "Track fixes for audit findings",
      "Explain risk and compliance to non-technical colleagues",
    ],
    codingLevel: "low",
    entryRoles: ["Compliance assistant", "IT audit trainee", "Risk analyst"],
    stageIds: ["grc-e1", "grc-e2", "grc-e3", "grc-e4"],
    certifications: [
      "isc2-cc",
      "comptia-security-plus",
      "pecb-iso-27001-foundation",
      "isaca-cisa",
      "isaca-crisc",
    ],
    portfolio: {
      title: "Fictional organisation risk and compliance assessment",
      description:
        "Assess a made-up organisation: its risks, its controls and how well they match a framework.",
      checklist: [
        "A risk register",
        "A control matrix mapped to a framework",
        "A mock audit report with a remediation tracker",
      ],
    },
    tags: ["governance", "risk", "compliance", "audit", "privacy"],
  },
  {
    id: "malware",
    title: "Malware analysis",
    summary:
      "A junior malware analyst studies how suspicious software works, writes detections for it and explains the findings. It is often a later specialisation after SOC, programming or DFIR experience.",
    dailyTasks: [
      "Examine suspicious files without running them",
      "Watch how a program behaves in an isolated lab",
      "Pull out indicators such as file hashes and domains",
      "Write detection rules",
      "Write clear summaries of what the software does",
    ],
    codingLevel: "high",
    entryRoles: ["SOC analyst", "DFIR analyst", "Software developer"],
    stageIds: ["malware-f1", "malware-f2", "malware-f3", "malware-f4"],
    certifications: ["giac-grem"],
    portfolio: {
      title: "Benign training binary analysis and detection report",
      description:
        "Analyse a harmless training program and write a report with a tested detection rule. Never share or run live malware.",
      checklist: [
        "Static analysis notes: hashes, strings and imports",
        "A behaviour summary from a safe or pre-recorded trace",
        "A detection rule tested against safe fixtures, with its limitations",
        "A written report",
      ],
    },
    tags: ["malware", "reverse-engineering", "detection", "yara", "analysis"],
  },
  {
    id: "appsec",
    title: "Application security / DevSecOps",
    summary:
      "A junior AppSec engineer helps developers prevent security problems in code and builds security checks into the way software is delivered.",
    dailyTasks: [
      "Review designs and code for security problems",
      "Run security scans and sort out the results",
      "Help developers fix vulnerabilities",
      "Build security checks into delivery pipelines",
      "Keep dependencies and secrets safe",
    ],
    codingLevel: "high",
    entryRoles: ["Software development", "QA", "DevOps", "Security testing"],
    stageIds: ["appsec-g1", "appsec-g2", "appsec-g3", "appsec-g4"],
    certifications: ["comptia-security-plus", "isc2-csslp", "portswigger-bscp"],
    portfolio: {
      title: "Secured demo application with threat model and CI checks",
      description:
        "Take a small demo app, write its threat model, fix its weaknesses and add automated security checks to its build pipeline.",
      checklist: [
        "A threat model",
        "Fixes for the vulnerabilities you found",
        "Security scans running in a CI pipeline",
        "A short note on what each security gate checks",
      ],
    },
    tags: ["appsec", "devsecops", "secure-coding", "ci-cd", "code-review"],
  },
  {
    id: "cti",
    title: "Cyber threat intelligence (CTI)",
    summary:
      "A junior CTI analyst researches who is attacking and how, judges how reliable sources are, and turns the findings into advice that defenders can act on.",
    dailyTasks: [
      "Read and assess public threat reports and advisories",
      "Rate how reliable a source is",
      "Link indicators and behaviours to known threats",
      "Write briefs for technical and non-technical readers",
      "Recommend defensive actions",
    ],
    codingLevel: "low-to-moderate",
    entryRoles: ["SOC", "Research", "Security operations"],
    stageIds: ["cti-h1", "cti-h2", "cti-h3", "cti-h4"],
    certifications: ["comptia-security-plus", "btl1", "giac-gcti"],
    portfolio: {
      title: "Public-source threat brief",
      description:
        "Research a threat using public sources only and write a brief with confidence labels and defensive recommendations.",
      checklist: [
        "A collection plan",
        "An ATT&CK mapping of a public advisory",
        "A brief with confidence labels and defensive recommendations",
      ],
    },
    tags: ["threat-intelligence", "research", "analysis", "reporting", "attack"],
  },
];