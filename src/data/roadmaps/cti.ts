import type { RoadmapNode } from "@/app/types/content";

/**
 * Cyber threat intelligence: junior CTI analyst path (stages H1 to H4).
 * Starts after the shared foundation and runs in order.
 *
 * Safety and ethics: use public sources and synthetic indicators only.
 * No personal targeting, no unauthorised collection, and no contact with
 * real threat actors or their infrastructure.
 *
 * NOTE: the assignment gives no hours for these stages. The estimatedHours
 * below are placeholder planning estimates and must be reviewed with the content owner.
 */
export const ctiNodes: RoadmapNode[] = [
  {
    id: "cti-h1",
    roleId: "cti",
    title: "Intelligence basics",
    description:
      "Learn how intelligence work is organised: the intelligence cycle, setting requirements, judging how reliable a source is and how confident you are in a conclusion.",
    prerequisites: ["found-f6"],
    difficulty: "intermediate",
    estimatedHours: 12,
    outcomes: [
      "Explain the intelligence cycle",
      "Turn a question into an intelligence requirement",
      "Rate a source's reliability and your own confidence",
      "Explain the difference between data, information and intelligence",
    ],
    resources: ["cisa-advisories", "mitre-attack-get-started"],
    practice:
      "Write a collection plan for a fictional organisation: the questions to answer, the public sources you would use, how you would rate each source and how you would record confidence. Use public sources only.",
    completionCriteria: [
      "A written collection plan for a fictional organisation",
      "Source reliability and confidence ratings for each source",
    ],
  },
  {
    id: "cti-h2",
    roleId: "cti",
    title: "Threat context",
    description:
      "Learn the language of threats: threat actors, campaigns, indicators, tactics, techniques and procedures (TTPs), and how the MITRE ATT&CK framework organises them.",
    prerequisites: ["cti-h1"],
    difficulty: "intermediate",
    estimatedHours: 14,
    outcomes: [
      "Explain what a threat actor and a campaign are",
      "Explain tactics, techniques and procedures (TTPs)",
      "Tell an indicator from a behaviour",
      "Map the behaviours in an advisory to MITRE ATT&CK",
    ],
    resources: ["mitre-attack-get-started", "cisa-advisories"],
    practice:
      "Choose a public advisory, such as a CISA cybersecurity advisory. Map the behaviours it describes to MITRE ATT&CK techniques, and list its indicators separately. Work only from the published advisory.",
    completionCriteria: [
      "An ATT&CK mapping of a public advisory",
      "A separate list of the advisory's indicators",
    ],
  },
  {
    id: "cti-h3",
    roleId: "cti",
    title: "Analysis",
    description:
      "Learn how to analyse threat data: correlation, structured analysis, false positives and the ideas behind STIX and TAXII, the standard formats and protocol for sharing threat information. MISP, and optionally OpenCTI, are free platforms for practising.",
    prerequisites: ["cti-h2"],
    difficulty: "intermediate",
    estimatedHours: 16,
    outcomes: [
      "Correlate indicators from different sources",
      "Use a structured method to test a hypothesis",
      "Spot and explain false positives",
      "Explain what STIX and TAXII are for",
    ],
    resources: ["misp-docs", "mitre-attack-get-started"],
    practice:
      "Take a set of synthetic (made-up) indicators and enrich them in a local MISP lab or a spreadsheet. Group them, note likely false positives and write down the hypothesis you tested. Do not investigate real people or contact any real infrastructure.",
    completionCriteria: [
      "An enriched table of synthetic indicators",
      "A note on the false positives and the hypothesis you tested",
    ],
  },
  {
    id: "cti-h4",
    roleId: "cti",
    title: "Dissemination",
    description:
      "Learn how to share intelligence so that it gets used: writing for a specific audience, giving recommendations people can act on, and being honest about uncertainty.",
    prerequisites: ["cti-h3"],
    difficulty: "intermediate",
    estimatedHours: 12,
    outcomes: [
      "Write for a specific audience, technical or non-technical",
      "Write recommendations that someone can act on",
      "Express uncertainty and confidence clearly",
      "Produce a short intelligence brief",
    ],
    resources: ["cisa-advisories", "mitre-attack-get-started"],
    practice:
      "Write a short threat brief from public sources only. Include confidence labels, what is known and unknown, and defensive recommendations. Do not name or target individuals.",
    completionCriteria: [
      "A public-source threat brief",
      "Confidence labels and defensive recommendations in the brief",
    ],
  },
];