import type { RoadmapNode } from "@/app/types/content";

/**
 * Ethical hacking / VAPT: junior penetration tester path (stages A1 to A4).
 * Starts after the shared foundation and runs in order.
 *
 * Safety: every practice task must stay on systems you own, deliberately
 * vulnerable labs, or platforms that give explicit permission.
 *
 * NOTE: the assignment gives no hours for these stages. The estimatedHours
 * below are placeholder planning estimates and must be reviewed with the content owner.
 */
export const vaptNodes: RoadmapNode[] = [
  {
    id: "vapt-a1",
    roleId: "vapt",
    title: "Web and network foundations",
    description:
      "Learn how web applications and network services fit together: HTTP requests and responses, sessions and cookies, access control and common network services. You will meet Burp Suite Community and Nmap here. Use them only on systems you own or have written permission to test.",
    prerequisites: ["found-f6"],
    difficulty: "intermediate",
    estimatedHours: 12,
    outcomes: [
      "Explain an HTTP request and response",
      "Describe how sessions and cookies keep a user logged in",
      "Explain what access control means",
      "Name common network services and the ports they use",
      "Describe the architecture of a lab application",
    ],
    resources: ["portswigger-web-security-academy", "owasp-wstg"],
    practice:
      "Set up a deliberately vulnerable web application in a local lab that you own. Draw its architecture (browser, web server, database and any other services) and explain how one request travels through it.",
    completionCriteria: [
      "A diagram of the lab application's architecture",
      "A written walk-through of one request and its response",
    ],
  },
  {
    id: "vapt-a2",
    roleId: "vapt",
    title: "Assessment methodology",
    description:
      "Learn how a security assessment is planned and run: scope, asset inventory, vulnerability scanning, validating findings and prioritising them. Tools such as Nmap and OWASP ZAP are useful here.",
    prerequisites: ["vapt-a1"],
    difficulty: "intermediate",
    estimatedHours: 14,
    outcomes: [
      "Write down the scope and rules for an assessment",
      "Build an inventory of the assets in scope",
      "Run a vulnerability scan and read its results",
      "Confirm whether a scanner finding is real",
      "Prioritise findings by risk",
    ],
    resources: ["owasp-wstg"],
    practice:
      "Assess a deliberately vulnerable local lab that you own. Write the scope first, take an inventory of the assets, run a scan, then validate and prioritise the findings.",
    completionCriteria: [
      "A written scope and asset inventory",
      "A list of validated, prioritised findings",
    ],
  },
  {
    id: "vapt-a3",
    roleId: "vapt",
    title: "Web application security",
    description:
      "Learn the main kinds of web weaknesses, known as the OWASP Top 10, including input handling, authentication and authorisation, and practise finding them in safe, legal labs.",
    prerequisites: ["vapt-a2"],
    difficulty: "intermediate",
    estimatedHours: 20,
    outcomes: [
      "Explain the OWASP Top 10 in plain words",
      "Explain how poor input handling leads to vulnerabilities",
      "Explain common authentication and authorisation mistakes",
      "Solve guided labs and explain why each one worked",
    ],
    resources: ["portswigger-web-security-academy", "owasp-wstg"],
    practice:
      "Complete a set of guided PortSwigger Web Security Academy labs. For each lab, write a short note on the weakness, how you found it and how it could be fixed.",
    completionCriteria: [
      "A list of the guided labs you completed",
      "A short note for each lab: the weakness, how you found it and the fix",
    ],
  },
  {
    id: "vapt-a4",
    roleId: "vapt",
    title: "Reporting and retesting",
    description:
      "Learn to turn technical findings into a clear report: severity, evidence, business impact, remediation advice and retesting after fixes.",
    prerequisites: ["vapt-a3"],
    difficulty: "intermediate",
    estimatedHours: 10,
    outcomes: [
      "Rate the severity of a finding and explain the rating",
      "Collect clear, safe evidence",
      "Explain business impact in plain words",
      "Write practical remediation advice",
      "Retest a fix and record the result",
    ],
    resources: ["owasp-wstg"],
    practice:
      "Write a sanitised assessment report for your lab, removing any real names, addresses or credentials. Include severity, evidence, business impact and remediation, then fix one issue and retest it.",
    completionCriteria: [
      "A sanitised assessment report",
      "Retest evidence for at least one fixed issue",
    ],
  },
];