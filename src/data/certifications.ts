import type { Certification, CertificationId } from "@/app/types/content";

/**
 * Optional credentials only. No certification is a prerequisite for a cybersecurity career.
 * Never add prices here: exam names, versions, fees and experience rules change.
 * Every officialUrl must be https:// and on the issuer's own site.
 */
export const certifications: Certification[] = [
  {
    id: "isc2-cc",
    name: "Certified in Cybersecurity (CC)",
    issuer: "ISC2",
    officialUrl: "https://www.isc2.org/Certifications/CC",
    level: "beginner",
    optionality: "optional",
    experienceNotes:
      "ISC2 describes CC as an entry-level credential for people new to cybersecurity, with no experience required.",
    costNotes:
      "Exam and annual maintenance fees apply. ISC2 has run free-exam programmes before, so check its site for current pricing and offers.",
    lastReviewed: "2026-12-04",
  },
  {
    id: "comptia-network-plus",
    name: "Network+",
    issuer: "CompTIA",
    officialUrl: "https://www.comptia.org/certifications/network",
    level: "intermediate",
    optionality: "optional",
    experienceNotes:
      "CompTIA lists recommended experience on the official page. Exam versions change, so confirm the current version before you book.",
    costNotes:
      "Paid exam. Training bundles are optional extras. Check CompTIA for current pricing.",
    lastReviewed: "2026-12-04",
  },
  {
    id: "comptia-security-plus",
    name: "Security+",
    issuer: "CompTIA",
    officialUrl: "https://www.comptia.org/certifications/security",
    level: "intermediate",
    optionality: "optional",
    experienceNotes:
      "CompTIA lists recommended experience on the official page, and some employers ask for this credential. A new exam version was announced for around November 2026, so confirm which version is current before you book.",
    costNotes:
      "Paid exam. Training bundles are optional extras. Check CompTIA for current pricing.",
    lastReviewed: "2026-12-04",
  },
  {
    id: "btl1",
    name: "Blue Team Level 1 (BTL1)",
    issuer: "Security Blue Team",
    officialUrl: "https://securityblue.team/why-btl1",
    level: "beginner",
    optionality: "optional",
    experienceNotes:
      "A practical, entry-level defensive credential that ends with a 24-hour incident response exam.",
    costNotes:
      "Paid course and exam bundle. Check Security Blue Team for current pricing and any discounts.",
    lastReviewed: "2026-12-04",
  },
  {
    id: "microsoft-sc-200",
    name: "Security Operations Analyst Associate (SC-200)",
    issuer: "Microsoft",
    officialUrl: "https://learn.microsoft.com/certifications/security-operations-analyst/",
    level: "intermediate",
    optionality: "optional",
    experienceNotes:
      "A Microsoft-focused, role-based credential built around Microsoft Sentinel and Microsoft Defender. Most useful if you are targeting employers that use Microsoft security tools.",
    costNotes:
      "Paid exam; Microsoft Learn study material is free. Check Microsoft for current exam fees in your region.",
    lastReviewed: "2026-12-04",
  },
  {
    id: "ejpt",
    name: "Junior Penetration Tester (eJPT)",
    issuer: "INE Security",
    officialUrl: "https://ine.com/security/certifications/ejpt-certification",
    level: "beginner",
    optionality: "optional",
    experienceNotes:
      "A fully hands-on, entry-level practical exam. INE updated it in 2026, so check which version is current before you book.",
    costNotes:
      "The exam voucher is bought through INE, often alongside a subscription. Check INE for current pricing.",
    lastReviewed: "2026-12-04",
  },
  {
    id: "pnpt",
    name: "Practical Network Penetration Tester (PNPT)",
    issuer: "TCM Security",
    officialUrl: "https://certifications.tcm-sec.com/pnpt/",
    level: "intermediate",
    optionality: "optional",
    experienceNotes:
      "A practical exam that simulates a full network engagement, with a written report and a live debrief. TCM Security suggests beginners start with its junior-level PJPT first.",
    costNotes:
      "Paid exam voucher, with an optional training bundle. Check TCM Security for current pricing.",
    lastReviewed: "2026-12-04",
  },
  {
    id: "oscp-plus",
    name: "OffSec Certified Professional (OSCP+)",
    issuer: "OffSec",
    officialUrl: "https://www.offsec.com/courses/pen-200/",
    level: "advanced",
    optionality: "later-career",
    experienceNotes:
      "A demanding hands-on exam, usually taken after more practical experience. Check OffSec for the current exam format and renewal rules.",
    costNotes:
      "Paid course and exam. Check OffSec for current pricing and purchase options.",
    lastReviewed: "2026-12-04",
  },
  {
    id: "ceh",
    name: "Certified Ethical Hacker (CEH)",
    issuer: "EC-Council",
    officialUrl: "https://www.eccouncil.org/train-certify/certified-ethical-hacker-ceh/",
    level: "intermediate",
    optionality: "employer-requested",
    experienceNotes:
      "A knowledge-based exam that some employers ask for. A separate practical exam also exists. Check the current version before you book.",
    costNotes:
      "Paid exam; training is optional. Check EC-Council for current pricing.",
    lastReviewed: "2026-12-04",
  },
  {
    id: "giac-gcfe",
    name: "GIAC Certified Forensic Examiner (GCFE)",
    issuer: "GIAC",
    officialUrl: "https://www.giac.org/certification/gcfe",
    level: "intermediate",
    optionality: "later-career",
    experienceNotes:
      "Focuses on collecting and analysing data from Windows systems. GIAC lists affiliated training, and practical experience helps.",
    costNotes:
      "Paid exam. Affiliated training is a separate cost. Check GIAC for current pricing.",
    lastReviewed: "2026-12-04",
  },
  {
    id: "giac-gcfa",
    name: "GIAC Certified Forensic Analyst (GCFA)",
    issuer: "GIAC",
    officialUrl: "https://www.giac.org/certification/gcfa",
    level: "advanced",
    optionality: "later-career",
    experienceNotes:
      "Aimed at incident response team members and experienced forensic analysts. Covers memory forensics, timeline analysis and advanced incident response.",
    costNotes:
      "Paid exam. Affiliated training is a separate cost. Check GIAC for current pricing.",
    lastReviewed: "2026-12-04",
  },
  {
    id: "aws-cloud-practitioner",
    name: "AWS Certified Cloud Practitioner",
    issuer: "Amazon Web Services",
    officialUrl: "https://aws.amazon.com/certification/certified-cloud-practitioner/",
    level: "beginner",
    optionality: "optional",
    experienceNotes:
      "A foundational credential for people new to the cloud, including those without an IT background. AWS says some AWS experience can help but is not required.",
    costNotes:
      "Paid exam. AWS offers a discount on later exams once you hold a certification. Check AWS for current pricing.",
    lastReviewed: "2026-12-04",
  },
  {
    id: "microsoft-az-900",
    name: "Azure Fundamentals (AZ-900)",
    issuer: "Microsoft",
    officialUrl: "https://learn.microsoft.com/credentials/certifications/azure-fundamentals/",
    level: "beginner",
    optionality: "optional",
    experienceNotes:
      "A foundational credential covering cloud concepts and core Azure services.",
    costNotes:
      "Paid exam; Microsoft Learn study material is free. Check Microsoft for current exam fees in your region.",
    lastReviewed: "2026-12-04",
  },
  {
    id: "aws-security-specialty",
    name: "AWS Certified Security - Specialty",
    issuer: "Amazon Web Services",
    officialUrl: "https://aws.amazon.com/certification/certified-security-specialty/",
    level: "advanced",
    optionality: "later-career",
    experienceNotes:
      "A specialty-level credential for people who secure AWS workloads. AWS lists recommended experience in the exam guide. Check which exam version is current before you book.",
    costNotes: "Paid exam. Check AWS for current pricing.",
    lastReviewed: "2026-12-04",
  },
  {
    id: "microsoft-sc-500",
    name: "Cloud and AI Security Engineer Associate (SC-500)",
    issuer: "Microsoft",
    officialUrl:
      "https://learn.microsoft.com/credentials/certifications/cloud-and-ai-security-engineer-associate/",
    level: "intermediate",
    optionality: "optional",
    experienceNotes:
      "Microsoft's current cloud security engineer credential. It replaced the Azure Security Engineer Associate (AZ-500), which retired on 31 August 2026. Check the exam page for its current status.",
    costNotes:
      "Paid exam; Microsoft Learn study material is free. Check Microsoft for current exam fees in your region.",
    lastReviewed: "2026-12-04",
  },
  {
    id: "pecb-iso-27001-foundation",
    name: "ISO/IEC 27001 Foundation",
    issuer: "PECB",
    officialUrl:
      "https://pecb.com/en/education-and-certification-for-individualsiso-iec-27001/iso-iec-27001-foundation",
    level: "beginner",
    optionality: "optional",
    experienceNotes:
      "Entry level: PECB lists no professional experience requirement. You complete its Foundation training course and pass the exam. Other providers offer ISO/IEC 27001 Internal Auditor courses; pick one that suits your employer or region.",
    costNotes:
      "Paid course and exam. Fees vary by training partner and format, so check PECB or an authorised partner for current pricing.",
    lastReviewed: "2026-12-04",
  },
  {
    id: "isaca-cisa",
    name: "Certified Information Systems Auditor (CISA)",
    issuer: "ISACA",
    officialUrl: "https://www.isaca.org/credentialing/cisa",
    level: "advanced",
    optionality: "later-career",
    experienceNotes:
      "You can sit the exam before you have the experience, but certification needs several years of qualifying audit, control or security work (ISACA lists five years, with some waivers). Check the official page for current requirements.",
    costNotes:
      "Paid exam and application, plus ongoing maintenance. Check ISACA for current pricing.",
    lastReviewed: "2026-12-04",
  },
  {
    id: "isaca-crisc",
    name: "Certified in Risk and Information Systems Control (CRISC)",
    issuer: "ISACA",
    officialUrl: "https://www.isaca.org/credentialing/crisc",
    level: "advanced",
    optionality: "later-career",
    experienceNotes:
      "Certification needs several years of qualifying risk and control work (ISACA lists three years across at least two job domains). Check the official page for current requirements.",
    costNotes:
      "Paid exam and application, plus ongoing maintenance. Check ISACA for current pricing.",
    lastReviewed: "2026-12-04",
  },
  {
    id: "giac-grem",
    name: "GIAC Reverse Engineering Malware (GREM)",
    issuer: "GIAC",
    officialUrl: "https://www.giac.org/certification/grem",
    level: "advanced",
    optionality: "later-career",
    experienceNotes:
      "Aimed at people who already protect organisations from malicious code. GIAC lists affiliated training, and practical experience helps. Check the official page for the current exam format.",
    costNotes:
      "Paid exam. Affiliated training is a separate cost. Check GIAC for current pricing.",
    lastReviewed: "2026-12-04",
  },
  {
    id: "isc2-csslp",
    name: "Certified Secure Software Lifecycle Professional (CSSLP)",
    issuer: "ISC2",
    officialUrl: "https://www.isc2.org/certifications/csslp",
    level: "advanced",
    optionality: "later-career",
    experienceNotes:
      "ISC2 requires several years of paid experience in software lifecycle security (its site lists four years). You can pass the exam first and become an Associate of ISC2 while you build the experience. Check the official page for current rules.",
    costNotes:
      "Paid exam, plus annual maintenance fees. Check ISC2 for current pricing.",
    lastReviewed: "2026-12-04",
  },
  {
    id: "portswigger-bscp",
    name: "Burp Suite Certified Practitioner (BSCP)",
    issuer: "PortSwigger",
    officialUrl: "https://portswigger.net/web-security/certification",
    level: "advanced",
    optionality: "optional",
    experienceNotes:
      "A hands-on web security exam aimed at penetration testers. PortSwigger asks you to finish preparation steps first, and you need an active Burp Suite Professional subscription to sit the exam.",
    costNotes:
      "Paid exam credit plus a Burp Suite Professional subscription. Check PortSwigger for current pricing.",
    lastReviewed: "2026-12-04",
  },
  {
    id: "giac-gcti",
    name: "GIAC Cyber Threat Intelligence (GCTI)",
    issuer: "GIAC",
    officialUrl: "https://www.giac.org/certification/cyber-threat-intelligence-gcti",
    level: "advanced",
    optionality: "later-career",
    experienceNotes:
      "Covers strategic, operational and tactical threat intelligence. GIAC lists affiliated training, and practical experience helps. Check the official page for the current exam format.",
    costNotes:
      "Paid exam. Affiliated training is a separate cost. Check GIAC for current pricing.",
    lastReviewed: "2026-12-04",
  },
];

/** Optional starter credentials suggested after the shared foundation. */
export const foundationCertificationIds: readonly CertificationId[] = [
  "isc2-cc",
  "comptia-network-plus",
  "comptia-security-plus",
];