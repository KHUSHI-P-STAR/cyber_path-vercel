import type { CareerSlug } from "@/app/types/content";
import type { ExportReadiness } from "@/app/types/plan";

/**
 * Career readiness help for each path: CV skill suggestions, interview
 * preparation prompts and entry-level job title search terms.
 *
 * Rules for this content:
 * - Never promise a job, a salary or exam success.
 * - CV skills are suggestions. Learners should list only what they have
 *   actually practised.
 * - Job search terms are job titles to search for, not guarantees that
 *   such roles exist in a given place.
 */
export const READINESS_NOTE =
  "These are suggestions to help you prepare. List only skills you have really practised. Nothing here promises a job, a salary or exam success.";

export const readiness: Record<CareerSlug, ExportReadiness> = {
  soc: {
    cvSkills: [
      "Log analysis (Windows and Linux)",
      "SIEM searching and dashboards (for example Wazuh)",
      "Alert triage and escalation",
      "MITRE ATT&CK mapping",
      "Detection rule basics (Sigma-style)",
      "Incident timelines and report writing",
      "Networking and operating system fundamentals",
    ],
    interviewPrompts: [
      "Explain the difference between a real alert and a false positive, and how you would decide which one you are looking at.",
      "Walk through how you would investigate a suspicious sign-in alert, step by step.",
      "What is a SIEM, and what could you do with one in your first week?",
      "How would you explain an incident to a manager who is not technical?",
      "Describe a lab or project where you triaged alerts, and what you would do differently next time.",
    ],
    jobSearchTerms: [
      "SOC analyst (Tier 1)",
      "Junior security analyst",
      "Security operations analyst",
      "Cyber defence analyst",
      "Security monitoring analyst",
    ],
  },
  vapt: {
    cvSkills: [
      "Web application testing methodology",
      "HTTP, sessions and access control",
      "Vulnerability scanning and validating findings",
      "OWASP Top 10 weaknesses",
      "Burp Suite Community, Nmap and OWASP ZAP (authorised lab use)",
      "Risk rating and remediation advice",
      "Security report writing and retesting",
    ],
    interviewPrompts: [
      "Why does an assessment need a written scope and permission before it starts?",
      "How would you tell whether a scanner finding is real?",
      "Explain one common web weakness, how you found it in a lab, and how it should be fixed.",
      "How would you explain the severity of a finding to a manager who is not technical?",
      "Describe how you would retest a fix.",
    ],
    jobSearchTerms: [
      "Junior penetration tester",
      "Trainee penetration tester",
      "Junior security consultant",
      "Vulnerability analyst",
      "Application security tester",
    ],
  },
  dfir: {
    cvSkills: [
      "Evidence handling and chain of custody",
      "Hashing and evidence registers",
      "Disk and file system analysis (for example Autopsy)",
      "Memory analysis (for example Volatility 3)",
      "Timeline building from several sources",
      "Separating facts from hypotheses",
      "Forensic report writing",
    ],
    interviewPrompts: [
      "Why does chain of custody matter, and how do hashes help?",
      "What is the difference between a fact and a hypothesis in a forensic report?",
      "What evidence would you collect first from a running computer, and why?",
      "How would you build a timeline from several sources?",
      "Describe the limits of what the evidence could show in a case you practised.",
    ],
    jobSearchTerms: [
      "Junior DFIR analyst",
      "Digital forensics analyst (entry level)",
      "Incident response analyst",
      "Forensic technician",
      "Junior cyber incident responder",
    ],
  },
  cloud: {
    cvSkills: [
      "Shared responsibility model",
      "Cloud identity and access management (IAM)",
      "Least-privilege policy review",
      "Configuration review against CIS Benchmarks",
      "Logging, monitoring and alerting basics",
      "Infrastructure as code and scanning (for example Terraform and Trivy)",
      "Secure cloud architecture design",
    ],
    interviewPrompts: [
      "Explain the shared responsibility model with an example.",
      "What does least privilege mean, and how would you spot a policy that is too broad?",
      "Name three common cloud configuration risks and how you would check for them.",
      "How does infrastructure as code help security?",
      "What would you do in the first hour after a cloud security alert?",
    ],
    jobSearchTerms: [
      "Junior cloud security analyst",
      "Junior cloud security engineer",
      "Cloud support associate",
      "Cloud operations engineer",
      "Security analyst (cloud)",
    ],
  },
  grc: {
    cvSkills: [
      "Risk assessment and risk registers",
      "Security policy writing",
      "Control mapping (NIST CSF, ISO/IEC 27001 themes, GDPR basics)",
      "Audit evidence and control testing",
      "Third-party (supplier) risk basics",
      "Spreadsheet-based reporting",
      "Clear writing for non-technical readers",
    ],
    interviewPrompts: [
      "How would you explain risk to someone who is not technical?",
      "Walk me through how you would build and update a risk register.",
      "What is the difference between a policy, a standard and a control?",
      "How would you map a control to a framework requirement?",
      "How would you collect evidence for an audit, and what makes evidence reliable?",
    ],
    jobSearchTerms: [
      "GRC analyst",
      "Junior risk analyst",
      "Compliance analyst",
      "IT audit associate",
      "Information security analyst (governance)",
    ],
  },
  malware: {
    cvSkills: [
      "Reading Python and C",
      "Static file analysis (hashes, strings and imports)",
      "Disassembly basics in Ghidra",
      "Safe analysis lab setup (for example REMnux in a virtual machine)",
      "Behaviour analysis from traces",
      "YARA rule writing and testing",
      "Analysis report writing",
    ],
    interviewPrompts: [
      "Why must malware analysis happen in an isolated environment?",
      "What can you learn from a file without running it?",
      "What is the difference between an indicator and a behaviour?",
      "How would you test a detection rule for false positives?",
      "How would you explain your findings to a SOC team?",
    ],
    jobSearchTerms: [
      "Junior malware analyst",
      "Junior threat researcher",
      "Reverse engineering trainee",
      "Junior detection engineer",
      "Security researcher (entry level)",
    ],
  },
  appsec: {
    cvSkills: [
      "Git and software engineering basics",
      "Threat modelling",
      "Secure coding for authentication, access control and input handling",
      "SAST, DAST and dependency scanning (Semgrep, OWASP ZAP, Trivy)",
      "CI/CD security checks (GitHub Actions)",
      "Finding triage and prioritisation",
      "OWASP ASVS and Cheat Sheet knowledge",
    ],
    interviewPrompts: [
      "What is a threat model, and how did you build one for a project?",
      "Explain SAST, DAST and dependency scanning, and when each is useful.",
      "How would you decide which scanner findings to fix first?",
      "How do you keep secrets out of a code repository?",
      "How would you add a security check to a CI pipeline without blocking developers unfairly?",
    ],
    jobSearchTerms: [
      "Junior application security engineer",
      "Product security analyst",
      "Junior DevSecOps engineer",
      "Security engineer (software)",
      "Secure code reviewer",
    ],
  },
  cti: {
    cvSkills: [
      "Intelligence cycle and requirements",
      "Source reliability and confidence ratings",
      "MITRE ATT&CK mapping",
      "Telling indicators from tactics, techniques and procedures (TTPs)",
      "Structured analysis and false-positive awareness",
      "Threat brief writing for different audiences",
      "Working with MISP (lab use)",
    ],
    interviewPrompts: [
      "What is the intelligence cycle, and where do requirements fit?",
      "How do you judge how reliable a source is, and how confident you are in a conclusion?",
      "What is the difference between an indicator and a TTP?",
      "How would you write the same finding for a technical reader and for a manager?",
      "What would you do if someone asked you to collect information about a private individual?",
    ],
    jobSearchTerms: [
      "Junior cyber threat intelligence analyst",
      "Threat intelligence analyst (entry level)",
      "Security research analyst",
      "Cyber intelligence analyst",
      "Threat research associate",
    ],
  },
};

export function getReadiness(roleId: CareerSlug): ExportReadiness {
  return readiness[roleId];
}