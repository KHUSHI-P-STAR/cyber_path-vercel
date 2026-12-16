import type { RoadmapNode } from "@/app/types/content";

/**
 * SOC / Blue Team: junior SOC analyst path (stages B1 to B4).
 * Starts after the shared foundation and runs in order.
 *
 * NOTE: the assignment gives no hours for these stages. The estimatedHours
 * below are placeholder planning estimates and must be reviewed with the content owner.
 */
export const socNodes: RoadmapNode[] = [
  {
    id: "soc-b1",
    roleId: "soc",
    title: "Telemetry",
    description:
      "Learn what computers and networks record about their own activity: Windows and Linux logs, network events and endpoint telemetry. Tools such as Sysmon and Wireshark are useful here.",
    prerequisites: ["found-f6"],
    difficulty: "intermediate",
    estimatedHours: 12,
    outcomes: [
      "Read Windows event logs and Linux logs in plain words",
      "Explain what network events and endpoint telemetry show",
      "Tell normal activity from suspicious activity in sample events",
      "Explain why logs are the starting point of every investigation",
    ],
    resources: ["microsoft-learn", "linux-journey"],
    practice:
      "Read a set of synthetic (made-up) Windows, Linux and network events. For each one, explain what it shows, and say which look normal and which look suspicious and why. Use only supplied or public training data.",
    completionCriteria: [
      "Written explanations for a set of synthetic events",
      "A short list of the events you flagged as suspicious, with reasons",
    ],
  },
  {
    id: "soc-b2",
    roleId: "soc",
    title: "SIEM",
    description:
      "Learn how a SIEM collects logs from many systems, lets you search them, and turns them into dashboards and alerts. You will practise triaging alerts using Wazuh, a free and open-source platform.",
    prerequisites: ["soc-b1"],
    difficulty: "intermediate",
    estimatedHours: 16,
    outcomes: [
      "Explain log ingestion and what a SIEM does",
      "Run simple searches and queries over log data",
      "Build a basic dashboard",
      "Triage an alert as real, false or needs-escalation",
    ],
    resources: ["wazuh-docs"],
    practice:
      "Set up Wazuh in a virtual machine or lab that you own, after checking the quickstart's hardware requirements. Connect one lab machine, then build a small dashboard and triage a few sample alerts.",
    completionCriteria: [
      "A working local Wazuh dashboard in your own lab",
      "Notes on how you triaged at least three alerts",
    ],
  },
  {
    id: "soc-b3",
    roleId: "soc",
    title: "Detection",
    description:
      "Learn how defenders describe and spot attacker behaviour: the MITRE ATT&CK framework, indicators, Sigma rule basics, and how to deal with false positives.",
    prerequisites: ["soc-b2"],
    difficulty: "intermediate",
    estimatedHours: 14,
    outcomes: [
      "Find a behaviour in MITRE ATT&CK and describe it in plain words",
      "Explain what an indicator is and why indicators go out of date",
      "Write a simple detection rule or detection idea",
      "Explain false positives and how to reduce them",
    ],
    resources: ["mitre-attack-get-started", "wazuh-docs"],
    practice:
      "Pick one ATT&CK technique and write a simple detection for it, as a Sigma-style rule or in plain language. Test it only against synthetic or lab-generated events in your own lab, and record any false positives.",
    completionCriteria: [
      "A documented detection test: technique, rule, test result and false-positive notes",
    ],
  },
  {
    id: "soc-b4",
    roleId: "soc",
    title: "Response",
    description:
      "Learn what happens after a real alert: triage, containment ideas, escalation, building an incident timeline and writing a clear incident report.",
    prerequisites: ["soc-b3"],
    difficulty: "intermediate",
    estimatedHours: 12,
    outcomes: [
      "Triage a group of alerts and decide what to escalate",
      "Explain basic containment ideas in plain words",
      "Build an incident timeline from events",
      "Write a clear incident report with recommendations",
    ],
    resources: ["mitre-attack-get-started", "microsoft-learn"],
    practice:
      "Using a synthetic incident scenario, triage the alerts, decide what to escalate, build a timeline of events and write a short incident report with recommendations.",
    completionCriteria: [
      "A written incident report for a synthetic incident",
      "An incident timeline that matches the evidence",
    ],
  },
];