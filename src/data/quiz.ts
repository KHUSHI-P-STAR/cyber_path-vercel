import type { QuestionId, QuizQuestion } from "@/app/types/quiz";

/** Interests: +3 points to each mapped role, at most two selections. */
export const INTEREST_POINTS = 3;
export const MAX_INTEREST_SELECTIONS = 2;
/** Work style: +2 points to each mapped role. */
export const WORK_STYLE_POINTS = 2;
/** Coding comfort ("comfortable" only): +1 point to each mapped role. */
export const CODING_POINTS = 1;

/** Questions in the order they are shown, one per screen. */
export const QUIZ_QUESTIONS: readonly QuizQuestion[] = [
  {
    id: "interests",
    prompt: "What sounds most interesting to you?",
    helpText: "Pick up to two, or choose Unsure. There are no wrong answers.",
    glossaryTerms: [
      "alert",
      "incident",
      "vulnerability",
      "malware",
      "cloud-security",
      "risk",
      "threat-intelligence",
    ],
    skippable: true,
    selection: "multiple",
    maxSelections: MAX_INTEREST_SELECTIONS,
    pointsPerRole: INTEREST_POINTS,
    options: [
      {
        id: "investigating-alerts",
        label: "Investigating alerts",
        description: "Working out whether a warning is a real problem and what happened.",
        roleIds: ["soc", "dfir"],
      },
      {
        id: "finding-weaknesses",
        label: "Finding weaknesses",
        description: "Looking for security gaps in systems and applications, with permission.",
        roleIds: ["vapt", "appsec"],
      },
      {
        id: "understanding-suspicious-files",
        label: "Understanding suspicious files",
        description: "Studying harmful software to learn what it does.",
        roleIds: ["malware", "dfir"],
      },
      {
        id: "protecting-cloud-systems",
        label: "Protecting cloud systems",
        description: "Keeping online services, accounts and settings safe.",
        roleIds: ["cloud", "appsec"],
      },
      {
        id: "policies-and-risk",
        label: "Policies and risk",
        description: "Deciding what could go wrong and which rules and controls reduce it.",
        roleIds: ["grc"],
      },
      {
        id: "tracking-adversaries",
        label: "Tracking adversaries",
        description: "Researching who attacks, how they work and what to watch for.",
        roleIds: ["cti", "soc"],
      },
      {
        id: "unsure",
        label: "Unsure",
        description: "Not sure yet. This adds no points to any role.",
        roleIds: [],
        isUnsure: true,
      },
    ],
  },
  {
    id: "work-style",
    prompt: "Which way of working suits you best?",
    helpText: "Choose the one that feels closest.",
    skippable: true,
    selection: "single",
    maxSelections: 1,
    pointsPerRole: WORK_STYLE_POINTS,
    options: [
      {
        id: "monitoring-and-responding",
        label: "Monitoring and responding",
        description: "Watching for problems and acting quickly when something happens.",
        roleIds: ["soc", "dfir"],
      },
      {
        id: "building-and-coding",
        label: "Building and coding",
        description: "Creating tools, automation and secure systems.",
        roleIds: ["appsec", "cloud", "malware"],
      },
      {
        id: "testing-systems",
        label: "Testing systems",
        description: "Checking how systems hold up and reporting what you find.",
        roleIds: ["vapt", "appsec"],
      },
      {
        id: "writing-and-research",
        label: "Writing and research",
        description: "Reading, analysing and explaining findings clearly.",
        roleIds: ["grc", "cti", "dfir"],
      },
    ],
  },
  {
    id: "coding-comfort",
    prompt: "How comfortable are you with coding?",
    helpText: "No role is ruled out by your answer. This only helps us suggest preparation.",
    glossaryTerms: ["python"],
    skippable: true,
    selection: "single",
    maxSelections: 1,
    pointsPerRole: CODING_POINTS,
    options: [
      {
        id: "none",
        label: "Not at all",
        description:
          "That is fine. Every path is open. We will start with gentle Python and scripting basics where a path needs them.",
        roleIds: [],
      },
      {
        id: "learning",
        label: "I am learning",
        description:
          "Good start. Keep practising small scripts alongside your roadmap, especially for paths that use code.",
        roleIds: [],
      },
      {
        id: "comfortable",
        label: "I am comfortable",
        description:
          "Great. Roles that use more code (application security, cloud and malware analysis) get a small boost.",
        roleIds: ["appsec", "malware", "cloud"],
      },
    ],
  },
  {
    id: "current-knowledge",
    prompt: "What do you already know?",
    helpText: "This only suggests where to start. You can change your starting point later.",
    skippable: true,
    options: [
      {
        id: "none",
        label: "Nothing yet",
        description: "I am new to computers, networks and security.",
        value: "none",
      },
      {
        id: "basic-it",
        label: "Basic IT",
        description: "I can use computers well and troubleshoot simple problems.",
        value: "basic-it",
      },
      {
        id: "networking-or-programming",
        label: "Networking or programming",
        description: "I understand networks or I can write simple programs.",
        value: "networking-or-programming",
      },
      {
        id: "security-experience",
        label: "Some security experience",
        description: "I have worked with security tools, labs or incidents.",
        value: "security-experience",
      },
    ],
  },
  {
    id: "weekly-hours",
    prompt: "How many hours a week can you study?",
    helpText: "Be realistic. Your plan is built around this.",
    skippable: true,
    options: [
      { id: "3", label: "About 3 hours", value: 3 },
      { id: "5", label: "About 5 hours", value: 5 },
      { id: "10", label: "About 10 hours", value: 10 },
      { id: "15", label: "About 15 hours", value: 15 },
    ],
  },
  {
    id: "budget",
    prompt: "What is your budget for learning?",
    helpText: "Free resources are enough to start. Paid options are always optional.",
    skippable: true,
    options: [
      {
        id: "free-only",
        label: "Free resources only",
        description: "Show free learning resources first.",
        value: "free-only",
      },
      {
        id: "open-to-paid",
        label: "Open to paid options",
        description: "Include paid courses and optional exams where useful.",
        value: "open-to-paid",
      },
    ],
  },
];

export function getQuizQuestion(id: QuestionId): QuizQuestion | undefined {
  return QUIZ_QUESTIONS.find((question) => question.id === id);
}