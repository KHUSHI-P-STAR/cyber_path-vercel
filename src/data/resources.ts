import type { Resource } from "@/app/types/content";

/**
 * Learning resources, referenced by ID from roadmap nodes.
 * Every URL must be https:// and from the official provider.
 * Re-check each link and update lastReviewed before release.
 */
export const resources: Resource[] = [
  {
    id: "cisco-skills-for-all",
    title: "Skills for All (free courses)",
    provider: "Cisco Networking Academy",
    url: "https://skillsforall.com/",
    costType: "free",
    level: "beginner",
    lastReviewed: "2026-12-04",
  },
  {
    id: "microsoft-learn",
    title: "Microsoft Learn",
    provider: "Microsoft",
    url: "https://learn.microsoft.com/",
    costType: "free",
    level: "beginner",
    lastReviewed: "2026-12-04",
  },
  {
    id: "linux-journey",
    title: "Linux Journey",
    provider: "LabEx (Linux Journey)",
    // linuxjourney.com redirects to this official page.
    url: "https://labex.io/linuxjourney",
    costType: "free",
    level: "beginner",
    lastReviewed: "2026-12-04",
  },
  {
    id: "python-docs-tutorial",
    title: "The Python Tutorial",
    provider: "Python Software Foundation",
    url: "https://docs.python.org/3/tutorial/",
    costType: "free",
    level: "beginner",
    lastReviewed: "2026-12-04",
  },
  {
    id: "mitre-attack-get-started",
    title: "MITRE ATT&CK: Get Started",
    provider: "MITRE",
    url: "https://attack.mitre.org/resources/",
    costType: "free",
    level: "intermediate",
    lastReviewed: "2026-12-04",
  },
  {
    id: "wazuh-docs",
    title: "Wazuh documentation: Getting started",
    provider: "Wazuh",
    url: "https://documentation.wazuh.com/current/getting-started/index.html",
    costType: "free",
    level: "intermediate",
    lastReviewed: "2026-12-04",
  },
  {
    id: "portswigger-web-security-academy",
    title: "Web Security Academy",
    provider: "PortSwigger",
    url: "https://portswigger.net/web-security",
    costType: "free",
    level: "intermediate",
    lastReviewed: "2026-12-04",
  },
  {
    id: "owasp-wstg",
    title: "OWASP Web Security Testing Guide (WSTG)",
    provider: "OWASP Foundation",
    // WSTG moved to its own subdomain; use versioned pages if you link deeper.
    url: "https://wstg.owasp.org/",
    costType: "free",
    level: "intermediate",
    lastReviewed: "2026-12-04",
  },
  {
    id: "nist-cftt",
    title: "Computer Forensics Tool Testing (CFTT) Program",
    provider: "NIST",
    // NIST reorganised its site; this is the current page.
    url: "https://www.nist.gov/itl/csd/secure-systems-and-applications/computer-forensics-tool-testing-program-cftt",
    costType: "free",
    level: "intermediate",
    lastReviewed: "2026-12-04",
  },
  {
    id: "digital-corpora",
    title: "Digital Corpora: forensic training data",
    provider: "Digital Corpora",
    url: "https://digitalcorpora.org/",
    costType: "free",
    level: "intermediate",
    lastReviewed: "2026-12-04",
  },
  {
    id: "volatility3-docs",
    title: "Volatility 3 documentation",
    provider: "Volatility Foundation",
    url: "https://volatility3.readthedocs.io/en/latest/",
    costType: "free",
    level: "intermediate",
    lastReviewed: "2026-12-04",
  },
  {
    id: "aws-skill-builder",
    title: "AWS Skill Builder (digital training)",
    provider: "Amazon Web Services",
    // Digital courses are free with an account; hands-on labs need a subscription.
    // Free training does not make AWS resources free: never launch billable services without approval.
    url: "https://aws.amazon.com/training/digital/",
    costType: "mixed",
    level: "beginner",
    lastReviewed: "2026-12-04",
  },
  {
    id: "cis-benchmarks",
    title: "CIS Benchmarks",
    provider: "Center for Internet Security",
    // Free PDFs for non-commercial use; a free CIS account is needed to download.
    url: "https://www.cisecurity.org/cis-benchmarks",
    costType: "free",
    level: "intermediate",
    lastReviewed: "2026-12-04",
  },
  {
    id: "nist-csf",
    title: "NIST Cybersecurity Framework (CSF) 2.0",
    provider: "NIST",
    url: "https://www.nist.gov/cyberframework",
    costType: "free",
    level: "intermediate",
    lastReviewed: "2026-12-04",
  },
  {
    id: "eur-lex-gdpr-summary",
    title: "General Data Protection Regulation (GDPR): summary",
    provider: "EUR-Lex (European Union)",
    // Plain-language summary with a link to the full legal text.
    url: "https://eur-lex.europa.eu/EN/legal-content/summary/general-data-protection-regulation-gdpr.html",
    costType: "free",
    level: "beginner",
    lastReviewed: "2026-12-04",
  },
  {
    id: "iso-27001-overview",
    title: "ISO/IEC 27001 overview",
    provider: "ISO",
    // The overview page is free. The full standard text is a paid purchase, and learners do not need it.
    url: "https://www.iso.org/standard/27001",
    costType: "free",
    level: "beginner",
    lastReviewed: "2026-12-04",
  },
  {
    id: "ghidra-sre",
    title: "Ghidra software reverse engineering framework",
    provider: "NSA Research Directorate",
    // Free and open source. Needs a recent 64-bit JDK; check the install guide.
    url: "https://ghidra-sre.org/",
    costType: "free",
    level: "intermediate",
    lastReviewed: "2026-12-04",
  },
  {
    id: "remnux-docs",
    title: "REMnux documentation",
    provider: "REMnux",
    // Free Linux toolkit for malware analysis. Runs on x86 machines and does not fully
    // support Apple Silicon. Always use it inside an isolated virtual machine.
    url: "https://docs.remnux.org/",
    costType: "free",
    level: "intermediate",
    lastReviewed: "2026-12-04",
  },
  {
    id: "malware-unicorn-re101",
    title: "Reverse Engineering 101 (static-analysis parts only)",
    provider: "Malware Unicorn",
    // This workshop uses real malware samples. Novices must follow only the static-analysis
    // parts and must never run a sample outside a properly isolated lab.
    url: "https://malwareunicorn.org/workshops/re101.html",
    costType: "free",
    level: "intermediate",
    lastReviewed: "2026-12-04",
  },
  {
    id: "github-docs",
    title: "GitHub Docs",
    provider: "GitHub",
    // Covers Git, repositories and GitHub Actions. Deep links can change; link to the home page.
    url: "https://docs.github.com/",
    costType: "free",
    level: "beginner",
    lastReviewed: "2026-12-04",
  },
  {
    id: "owasp-asvs",
    title: "OWASP Application Security Verification Standard (ASVS)",
    provider: "OWASP Foundation",
    url: "https://owasp.org/projects/ASVS",
    costType: "free",
    level: "intermediate",
    lastReviewed: "2026-12-04",
  },
  {
    id: "owasp-cheat-sheets",
    title: "OWASP Cheat Sheet Series",
    provider: "OWASP Foundation",
    url: "https://cheatsheetseries.owasp.org/",
    costType: "free",
    level: "intermediate",
    lastReviewed: "2026-12-04",
  },
  {
    id: "cisa-advisories",
    title: "CISA Cybersecurity Alerts & Advisories",
    provider: "CISA",
    // Public reports on real threats. Read them as published; never act on named targets.
    url: "https://www.cisa.gov/news-events/cybersecurity-advisories",
    costType: "free",
    level: "intermediate",
    lastReviewed: "2026-12-04",
  },
  {
    id: "misp-docs",
    title: "MISP documentation",
    provider: "MISP Project",
    // Free, open-source threat intelligence platform. Run it only in your own lab.
    url: "https://misp-project.org/documentation",
    costType: "free",
    level: "intermediate",
    lastReviewed: "2026-12-04",
  },
];