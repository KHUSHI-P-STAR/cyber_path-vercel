import type { RoadmapNode } from "@/app/types/content";

/**
 * Digital forensics & incident response: DFIR analyst path (stages C1 to C4).
 * Starts after the shared foundation and runs in order.
 *
 * Safety: use only public training images, provided captures and data you are
 * allowed to use. Never examine real people's data.
 *
 * NOTE: the assignment gives no hours for these stages. The estimatedHours
 * below are placeholder planning estimates and must be reviewed with the content owner.
 */
export const dfirNodes: RoadmapNode[] = [
  {
    id: "dfir-c1",
    roleId: "dfir",
    title: "Evidence handling",
    description:
      "Learn how evidence is collected and protected so that others can trust it: chain of custody, hashes, acquisition principles and privacy. Tools such as FTK Imager are used where available.",
    prerequisites: ["found-f6"],
    difficulty: "intermediate",
    estimatedHours: 8,
    outcomes: [
      "Explain chain of custody and why it matters",
      "Explain what a hash is and how it shows evidence has not changed",
      "Describe the principles of acquiring evidence without altering it",
      "Explain the privacy and legal limits of handling evidence",
    ],
    resources: ["nist-cftt", "digital-corpora"],
    practice:
      "Using a public training image or sample files, create an evidence register. Record each item, who handled it, when, and its hash value. Use only training data you are allowed to use.",
    completionCriteria: [
      "A sample evidence register with item details and hash values",
      "A chain-of-custody note for each item",
    ],
  },
  {
    id: "dfir-c2",
    roleId: "dfir",
    title: "Disk and file analysis",
    description:
      "Learn how files are stored on a disk: file systems, metadata, the idea of deleted files and how to build a timeline. Autopsy is a free tool used for this.",
    prerequisites: ["dfir-c1"],
    difficulty: "intermediate",
    estimatedHours: 16,
    outcomes: [
      "Explain how a file system stores files",
      "Read file metadata such as dates and owners",
      "Explain in plain words how deleted files can sometimes be found",
      "Build a simple timeline of file activity",
    ],
    resources: ["digital-corpora", "nist-cftt"],
    practice:
      "Examine a public training disk image, such as an NPS Test Disk Image from Digital Corpora, in your own lab. Record the file system details, the interesting files and a short timeline. Avoid any disk images that need special approval to use.",
    completionCriteria: [
      "Notes on the training image's file system and key files",
      "A simple timeline of file activity",
    ],
  },
  {
    id: "dfir-c3",
    roleId: "dfir",
    title: "Memory and artefacts",
    description:
      "Learn what a computer's memory holds and where else systems leave traces: processes, memory artefacts, browser history and operating system logs. Volatility 3 is a free memory analysis tool.",
    prerequisites: ["dfir-c2"],
    difficulty: "intermediate",
    estimatedHours: 16,
    outcomes: [
      "Explain what is stored in a computer's memory",
      "List the processes found in a memory capture",
      "Find browser and operating system artefacts",
      "Explain why memory evidence can disappear quickly",
    ],
    resources: ["volatility3-docs", "digital-corpora"],
    practice:
      "Analyse a provided or public training memory capture with Volatility 3 in your own lab. List the processes, note anything unusual and record the commands you ran.",
    completionCriteria: [
      "A process list from the training capture with notes on unusual items",
      "A record of the commands you ran and their results",
    ],
  },
  {
    id: "dfir-c4",
    roleId: "dfir",
    title: "Incident reconstruction",
    description:
      "Learn to put evidence together into a story you can defend: correlating evidence from different sources, separating facts from hypotheses and reporting the limits of what you know.",
    prerequisites: ["dfir-c3"],
    difficulty: "intermediate",
    estimatedHours: 12,
    outcomes: [
      "Combine evidence from disk, memory and logs into one timeline",
      "Separate facts from hypotheses",
      "Explain the limits of what the evidence shows",
      "Write a clear case report",
    ],
    resources: ["nist-cftt", "digital-corpora"],
    practice:
      "Using a public training scenario, such as one from the scenarios on Digital Corpora, combine your findings into one timeline. Write a case report with evidence hashes, facts, hypotheses and limitations.",
    completionCriteria: [
      "A case report with evidence hashes and a timeline",
      "Facts, hypotheses and limitations are clearly separated",
    ],
  },
];