# CyberPath Content Editing Guide

This guide explains how to add or update cybersecurity roles, roadmap topics, learning resources, and certifications in CyberPath without breaking app logic or tests.

## 1. Where Content Lives

- **Role & Roadmap Data:** Check `src/data/` or `src/lib/` where role definitions, roadmap stages/topics, study hour estimates, and learning resources are structured.
- **Discovery & Plan Logic:** Keep content fields aligned with types and selectors used by the quiz (`/cyberpath/discover`), roadmap (`/cyberpath/roadmap/[role]`), and plan builder (`/cyberpath/plan`).

## 2. Adding or Updating Roles, Topics & Resources

1. **Roles & Roadmaps:** Add new roles or edit existing stages/topics while keeping unique IDs/slugs and valid route mappings (`/cyberpath/roadmap/[role]`).
2. **Learning Resources:** Specify accurate titles, providers, cost/budget tags (`free` vs. paid), and links; verify links and check dates when updating.
3. **Hours & Readiness:** Ensure topic hour estimates and readiness/certification items match what the plan schedule and export view expect.

## 3. Validation & Testing After Edits

After any content change, run the full verification suite:

```bash
npm install --legacy-peer-deps
npm run lint
npm test
npm run build