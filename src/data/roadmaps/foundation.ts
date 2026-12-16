import type { RoadmapNode } from "@/app/types/content";

/**
 * Shared foundation: every career path begins here (about 66 hours).
 * Each stage depends on the previous one; topics can be revisited at any time.
 * Hours are planning estimates, not guarantees.
 */
export const foundationNodes: RoadmapNode[] = [
  {
    id: "found-f1",
    roleId: "shared",
    title: "Digital literacy",
    description:
      "Get comfortable with the everyday building blocks of computing: files, operating systems, browsers, accounts, the command line and virtual machines.",
    prerequisites: [],
    difficulty: "beginner",
    estimatedHours: 8,
    outcomes: [
      "Organise files and folders with clear names",
      "Explain what an operating system does",
      "Describe a client/server interaction in plain words",
      "Run a few basic command-line commands",
      "Explain what a virtual machine is and why practice labs use them",
    ],
    resources: ["cisco-skills-for-all", "linux-journey"],
    practice:
      "Organise a folder of sample files on your own computer, then write a short explanation of what happens between your browser (client) and a website (server) when a page loads.",
    completionCriteria: [
      "Files are organised in a clear folder structure",
      "You have a written or drawn explanation of a client/server interaction",
    ],
  },
  {
    id: "found-f2",
    roleId: "shared",
    title: "Networking",
    description:
      "Learn how computers talk to each other: IP addresses, DNS, HTTP and HTTPS, TCP and UDP, ports, routing, firewalls and Wi-Fi.",
    prerequisites: ["found-f1"],
    difficulty: "beginner",
    estimatedHours: 14,
    outcomes: [
      "Explain what an IP address and a port are",
      "Describe what DNS does when you open a website",
      "Tell the difference between TCP and UDP",
      "Explain what a firewall and a router do",
      "Read a simple network diagram",
    ],
    resources: ["cisco-skills-for-all", "linux-journey"],
    practice:
      "Draw a diagram of your own home network. Then open a sample packet capture file supplied with your course or a public training file, and find one DNS request and one HTTP or HTTPS connection.",
    completionCriteria: [
      "A labelled diagram of your home network",
      "Notes explaining what you found in the sample packet capture",
    ],
  },
  {
    id: "found-f3",
    roleId: "shared",
    title: "Systems",
    description:
      "Learn the basics of Linux and Windows: users, permissions, processes, logs and updates.",
    prerequisites: ["found-f2"],
    difficulty: "beginner",
    estimatedHours: 12,
    outcomes: [
      "Explain what users and permissions are",
      "List the running processes on a system",
      "Find and read system logs",
      "Explain why updates matter for security",
    ],
    resources: ["linux-journey", "microsoft-learn"],
    practice:
      "In a virtual machine or on a computer you own, create a local lab user with limited permissions. Then look through sample system logs and identify login and update events.",
    completionCriteria: [
      "A local lab user created with limited permissions",
      "A short list of system events you identified in sample logs",
    ],
  },
  {
    id: "found-f4",
    roleId: "shared",
    title: "Security basics",
    description:
      "Learn the core ideas of security: the CIA triad, threats, vulnerabilities and risk, authentication and MFA, encryption and hashing, backups and social engineering.",
    prerequisites: ["found-f3"],
    difficulty: "beginner",
    estimatedHours: 12,
    outcomes: [
      "Explain confidentiality, integrity and availability",
      "Tell the difference between a threat, a vulnerability and a risk",
      "Explain why MFA and backups help",
      "Describe how encryption and hashing differ",
      "Recognise common social engineering tricks",
    ],
    resources: ["cisco-skills-for-all", "microsoft-learn"],
    practice:
      "Read a fictional small-business scenario. List its important assets, the threats and the weaknesses, rate the risks, and suggest simple fixes such as MFA, backups and updates.",
    completionCriteria: [
      "A written risk assessment of the fictional small business",
      "Each risk has a suggested fix",
    ],
  },
  {
    id: "found-f5",
    roleId: "shared",
    title: "Scripting and web",
    description:
      "Learn Python basics, JSON, HTML, HTTP requests, Git and basic SQL. These tools appear in almost every cybersecurity path.",
    prerequisites: ["found-f4"],
    difficulty: "intermediate",
    estimatedHours: 12,
    outcomes: [
      "Write a short Python script with variables, loops and functions",
      "Read and write JSON data",
      "Explain the structure of a simple HTML page",
      "Make a basic HTTP request",
      "Save your work in a Git repository",
    ],
    resources: ["python-docs-tutorial"],
    practice:
      "Write a small Python script that reads a synthetic (made-up) log file, counts events by type and prints a summary. Save it in a Git repository with a clear commit message.",
    completionCriteria: [
      "A working script that parses a synthetic log file",
      "The script is committed to a Git repository",
    ],
  },
  {
    id: "found-f6",
    roleId: "shared",
    title: "Ethics and practice",
    description:
      "Learn how to practise safely and legally: authorisation, scope, privacy, responsible disclosure, safe labs and documentation.",
    prerequisites: ["found-f5"],
    difficulty: "beginner",
    estimatedHours: 8,
    outcomes: [
      "Explain why you need permission before testing any system",
      "Define the scope of a practice lab",
      "Describe responsible disclosure",
      "Write a clear, short findings report",
    ],
    resources: ["cisco-skills-for-all"],
    practice:
      "Write a one-page scope for a safe practice lab: what you may test, what you may not, and who gives permission. Then write a short findings report about a fictional issue.",
    completionCriteria: [
      "A written lab scope with permitted and not-permitted activities",
      "A short findings report about a fictional issue",
    ],
  },
];