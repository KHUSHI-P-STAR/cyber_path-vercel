import type { RoadmapNode } from "@/app/types/content";

/**
 * Governance, risk & compliance: GRC analyst path (stages E1 to E4).
 * Starts after the shared foundation and runs in order.
 *
 * Safety: every practice task uses a fictional organisation. Never use a real
 * company's internal documents, evidence or data.
 *
 * NOTE: the assignment gives no hours for these stages. The estimatedHours
 * below are placeholder planning estimates and must be reviewed with the content owner.
 */
export const grcNodes: RoadmapNode[] = [
  {
    id: "grc-e1",
    roleId: "grc",
    title: "Governance",
    description:
      "Learn how an organisation decides who is responsible for security: policies, accountability, asset ownership and the different types of controls, such as preventive, detective and corrective.",
    prerequisites: ["found-f6"],
    difficulty: "intermediate",
    estimatedHours: 10,
    outcomes: [
      "Explain what a security policy is and what it should contain",
      "Explain accountability and asset ownership",
      "Tell preventive, detective and corrective controls apart",
      "Write a short policy in clear language",
    ],
    resources: ["iso-27001-overview", "nist-csf"],
    practice:
      "Draft a short information security policy for a fictional organisation. State its purpose and scope, who is responsible for what, and the rules people must follow.",
    completionCriteria: [
      "A draft security policy for a fictional organisation",
      "A list of who is accountable for each rule",
    ],
  },
  {
    id: "grc-e2",
    roleId: "grc",
    title: "Risk management",
    description:
      "Learn how to find, rate and deal with risk: identifying risks, judging likelihood and impact, choosing a treatment and keeping a risk register. A spreadsheet is all you need.",
    prerequisites: ["grc-e1"],
    difficulty: "intermediate",
    estimatedHours: 14,
    outcomes: [
      "Identify risks to an organisation's assets",
      "Rate the likelihood and impact of a risk",
      "Explain the risk treatment options: accept, reduce, transfer and avoid",
      "Build and update a risk register",
      "Explain what residual risk is",
    ],
    resources: ["nist-csf", "iso-27001-overview"],
    practice:
      "Build a risk register in a spreadsheet for a fictional organisation. List its risks, rate likelihood and impact, choose a treatment for each one and name an owner.",
    completionCriteria: [
      "A risk register with ratings, treatments and owners",
      "A short explanation of how you rated one risk",
    ],
  },
  {
    id: "grc-e3",
    roleId: "grc",
    title: "Frameworks and privacy",
    description:
      "Learn the main frameworks and rules that organisations follow: ISO/IEC 27001, the NIST Cybersecurity Framework, the basics of the GDPR, and how to think about risk from suppliers and other third parties.",
    prerequisites: ["grc-e2"],
    difficulty: "intermediate",
    estimatedHours: 16,
    outcomes: [
      "Explain what ISO/IEC 27001 and the NIST CSF are for",
      "Explain the basic ideas of the GDPR in plain words",
      "Explain third-party (supplier) risk",
      "Map a control to the requirement it supports",
    ],
    resources: ["iso-27001-overview", "nist-csf", "eur-lex-gdpr-summary"],
    practice:
      "Take a set of sample controls, such as MFA, backups and access reviews. Map each one to a NIST CSF 2.0 outcome or a GDPR principle, and note which ISO/IEC 27001 theme it supports. Use a control matrix in a spreadsheet.",
    completionCriteria: [
      "A control matrix mapping each sample control to a requirement",
      "A note on one supplier risk and the control that reduces it",
    ],
  },
  {
    id: "grc-e4",
    roleId: "grc",
    title: "Assurance",
    description:
      "Learn how organisations check that their controls really work: audit evidence, control testing, findings and tracking fixes until they are closed.",
    prerequisites: ["grc-e3"],
    difficulty: "intermediate",
    estimatedHours: 14,
    outcomes: [
      "Explain what audit evidence is",
      "Test whether a control works as described",
      "Write a finding with evidence and a recommendation",
      "Track remediation actions until they are closed",
    ],
    resources: ["nist-csf", "iso-27001-overview"],
    practice:
      "Prepare a mock audit report for a fictional organisation. Test a few sample controls against supplied evidence, write findings and recommendations, and set up a remediation tracker.",
    completionCriteria: [
      "A mock audit report with evidence-based findings",
      "A remediation tracker with owners and due dates",
    ],
  },
];