/**
 * Plain-language explanations for terms that beginners may not know.
 * Keys match the glossaryTerms listed on quiz questions in data/quiz.ts.
 * Write for someone with no security background: short, calm, no jargon.
 */
export interface GlossaryEntry {
  /** Stable lowercase key, kebab-case. */
  key: string;
  /** How the term is shown to the learner. */
  term: string;
  definition: string;
  /** An everyday comparison that makes the idea easier to remember. */
  example: string;
}

export const glossary: GlossaryEntry[] = [
  /* Terms used by the quiz */
  {
    key: "alert",
    term: "Alert",
    definition:
      "A warning from a security tool that something may be wrong. Alerts are not always real problems, so analysts check whether each one needs action.",
    example: "Like a smoke alarm: it might be a real fire, or just burnt toast.",
  },
  {
    key: "incident",
    term: "Incident",
    definition:
      "A security event that harms an organisation, or could, such as a stolen password being used or files being locked by ransomware. Teams investigate it, stop it and learn from it.",
    example: "An alert is the alarm sounding. An incident is when there really is a fire.",
  },
  {
    key: "vulnerability",
    term: "Vulnerability",
    definition:
      "A weakness in software, a system or a process that an attacker could use.",
    example: "An unlocked window in an otherwise secure house.",
  },
  {
    key: "malware",
    term: "Malware",
    definition:
      "Harmful software built to damage systems, steal data or give an attacker control. Viruses, ransomware and spyware are all kinds of malware.",
    example: "A fake parcel that causes trouble as soon as you open it.",
  },
  {
    key: "cloud-security",
    term: "Cloud security",
    definition:
      "Protecting the data, accounts and services that run on someone else's computers over the internet, such as AWS or Azure. You and the cloud provider each secure different parts.",
    example: "Renting a flat: the landlord secures the building, and you lock your own door.",
  },
  {
    key: "risk",
    term: "Risk",
    definition:
      "How likely it is that something bad happens, and how much damage it would do. Teams rate risks so they can deal with the biggest ones first.",
    example: "Leaving a bike unlocked on a busy street is riskier than leaving it in your hallway.",
  },
  {
    key: "threat-intelligence",
    term: "Threat intelligence",
    definition:
      "Information about who attacks, how they work and what to watch for, written so that defenders can act on it.",
    example: "A neighbourhood bulletin about local burglars and the tricks they use.",
  },
  {
    key: "python",
    term: "Python",
    definition:
      "A beginner-friendly programming language that security teams use to automate tasks, read logs and build small tools.",
    example: "A way to ask the computer to do repetitive checks for you.",
  },

  /* Other terms that appear in roadmaps */
  {
    key: "soc",
    term: "SOC (security operations centre)",
    definition:
      "A team that watches for security alerts and responds to them, often around the clock.",
    example: "A control room that monitors many cameras and sends help when something looks wrong.",
  },
  {
    key: "siem",
    term: "SIEM",
    definition:
      "A tool that collects logs from many systems in one place, lets you search them and raises alerts. The name stands for security information and event management.",
    example: "A search engine for everything your computers have written down.",
  },
  {
    key: "log",
    term: "Log",
    definition:
      "A record that a system keeps of what happened and when, such as sign-ins, errors and file changes.",
    example: "A building's visitor book.",
  },
  {
    key: "mfa",
    term: "MFA (multi-factor authentication)",
    definition:
      "Proving who you are with more than one thing, such as a password plus a code from your phone.",
    example: "A bank card needs both the card and your PIN.",
  },
  {
    key: "encryption",
    term: "Encryption",
    definition:
      "Scrambling data so that only someone with the right key can read it.",
    example: "A letter written in a secret code that only you and the receiver can read.",
  },
  {
    key: "hash",
    term: "Hash",
    definition:
      "A short fingerprint calculated from some data. If the data changes even slightly, the fingerprint changes, so hashes show whether something was altered.",
    example: "A sealed envelope: a broken seal tells you someone opened it.",
  },
  {
    key: "phishing",
    term: "Phishing",
    definition:
      "A message that tries to trick you into clicking a link, opening a file or giving away information.",
    example: "A fake bank letter asking you to confirm your PIN.",
  },
  {
    key: "firewall",
    term: "Firewall",
    definition:
      "A filter that allows or blocks network traffic according to a set of rules.",
    example: "A security guard at the gate checking who may come in.",
  },
  {
    key: "authorised-testing",
    term: "Authorised testing",
    definition:
      "Testing a system's security only with the owner's clear permission and within an agreed scope. Testing without permission can be illegal and cause real harm.",
    example: "A locksmith you hired to test your locks, not a stranger trying your door.",
  },
  {
    key: "compliance",
    term: "Compliance",
    definition:
      "Following the laws, standards and rules that apply to an organisation, and being able to show that you do.",
    example: "Keeping the records that prove your restaurant passes its hygiene inspection.",
  },
  {
    key: "forensics",
    term: "Digital forensics",
    definition:
      "Carefully collecting and examining digital evidence so that what happened can be explained and trusted.",
    example: "A detective who protects the crime scene so nothing gets changed.",
  },
];

const glossaryByKey = new Map<string, GlossaryEntry>(
  glossary.map((entry) => [entry.key, entry]),
);

export function getGlossaryEntry(key: string): GlossaryEntry | undefined {
  return glossaryByKey.get(key);
}