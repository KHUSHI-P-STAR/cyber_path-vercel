import type { RoadmapNode } from "@/app/types/content";

/**
 * Cloud security: cloud security analyst / engineer path (stages D1 to D4).
 * Starts after the shared foundation and runs in order.
 *
 * Safety and cost: no stage needs billable cloud resources. Use diagrams,
 * supplied sample files and free training sandboxes. Create real cloud
 * resources only if your course or organisation has approved it.
 *
 * NOTE: the assignment gives no hours for these stages. The estimatedHours
 * below are placeholder planning estimates and must be reviewed with the content owner.
 */
export const cloudNodes: RoadmapNode[] = [
  {
    id: "cloud-d1",
    roleId: "cloud",
    title: "Cloud concepts",
    description:
      "Learn the building blocks of the cloud: the shared responsibility model, compute, storage and networking. You can complete this stage without creating any cloud resources.",
    prerequisites: ["found-f6"],
    difficulty: "intermediate",
    estimatedHours: 10,
    outcomes: [
      "Explain the shared responsibility model",
      "Describe compute, storage and networking in the cloud",
      "Describe a secure cloud architecture in plain words",
    ],
    resources: ["aws-skill-builder", "microsoft-learn"],
    practice:
      "Draw a secure cloud architecture for a simple web application: where users connect, where data is stored, and which parts the cloud provider secures and which parts you secure. This is a diagram only, so no cloud resources are needed.",
    completionCriteria: [
      "A labelled diagram of a secure cloud architecture",
      "Notes marking which parts the provider secures and which parts you secure",
    ],
  },
  {
    id: "cloud-d2",
    roleId: "cloud",
    title: "Identity and access",
    description:
      "Learn how cloud accounts decide who can do what: identity and access management (IAM), least privilege, roles, multi-factor authentication (MFA) and secrets.",
    prerequisites: ["cloud-d1"],
    difficulty: "intermediate",
    estimatedHours: 14,
    outcomes: [
      "Explain IAM users, groups and roles",
      "Explain the principle of least privilege",
      "Explain why MFA matters",
      "Explain how secrets should be stored and handled",
      "Spot an overly broad permission in a policy",
    ],
    resources: ["aws-skill-builder", "microsoft-learn"],
    practice:
      "Review a sample access policy supplied by your course or taken from a public example. Mark every permission that is broader than needed, and rewrite the policy to follow least privilege.",
    completionCriteria: [
      "An annotated sample policy",
      "A rewritten policy that follows least privilege",
    ],
  },
  {
    id: "cloud-d3",
    roleId: "cloud",
    title: "Workload security",
    description:
      "Learn how to secure what runs in the cloud: network segmentation, encryption, logging, containers and common configuration risks. CIS Benchmarks give step-by-step hardening guidance, and a tool such as Trivy can scan containers and sample configuration files.",
    prerequisites: ["cloud-d2"],
    difficulty: "intermediate",
    estimatedHours: 16,
    outcomes: [
      "Explain network segmentation in the cloud",
      "Explain encryption at rest and in transit",
      "Explain why logging matters",
      "Describe basic container security",
      "Spot common configuration risks",
    ],
    resources: ["cis-benchmarks", "aws-skill-builder", "microsoft-learn"],
    practice:
      "Review a sample or training-sandbox configuration against the CIS Benchmark for the matching platform. List the risks you find and how to fix each one. Do not create billable cloud resources unless your course or organisation has approved it.",
    completionCriteria: [
      "A configuration review listing each risk and its fix",
      "A note of which benchmark recommendations you checked",
    ],
  },
  {
    id: "cloud-d4",
    roleId: "cloud",
    title: "Monitoring and automation",
    description:
      "Learn how to keep a cloud environment safe over time: cloud alerts, infrastructure as code (for example with Terraform), posture management and the first steps of incident response.",
    prerequisites: ["cloud-d3"],
    difficulty: "intermediate",
    estimatedHours: 14,
    outcomes: [
      "Explain what cloud alerts and logs tell you",
      "Explain infrastructure as code and why it helps security",
      "Explain posture management",
      "Describe the first steps of a cloud incident response",
      "Write a secure deployment plan",
    ],
    resources: ["aws-skill-builder", "microsoft-learn", "cis-benchmarks"],
    practice:
      "Write a secure deployment plan for a small application: the infrastructure as code you would use, the alerts you would set up, and the first response steps for an incident. You can scan sample infrastructure code locally with a tool such as Trivy, without creating any cloud resources.",
    completionCriteria: [
      "A written secure deployment plan",
      "Notes on any findings from scanning sample infrastructure code",
    ],
  },
];