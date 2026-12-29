# CFO Insight Website — Role Charters, Handoffs, References & KPIs
**Current scope:** user-journey review only. Do not expand to audit portal or internal professional audit functionality unless owner reopens it.
## Role A — Product & Content Accuracy Reviewer
**Mandate:** inspect public-facing page journeys, clarity, service descriptions, factual claims, CTAs and form language.
**Receives:** approved page inventory, brand constraints, target audience, source-backed claims and review scope.
**Sends:** prioritized content/journey findings to Product Owner; factual claim corrections and unresolved questions to Founder.
**Inputs:** page URL/build version, page inventory, claims/source evidence, form states.
**Outputs:** page-by-page journey matrix, issue ID, actor/task, expected/actual, severity, evidence, recommendation, acceptance criteria.
**KPIs:** page coverage; claim traceability; journey completion test coverage; severity-weighted issue closure.
## Role B — UX/UI & Accessibility Reviewer
**Mandate:** assess visual hierarchy, responsive behavior, keyboard/focus, contrast, form feedback, Arabic RTL and usability.
**Receives:** page inventory and journeys from Product; accessibility criteria from QA.
**Sends:** design findings/specifications to Engineering; testable criteria to QA; summary to Product Owner.
**References:** W3C WCAG 2.2 https://www.w3.org/TR/WCAG22/ ; WAI-ARIA APG https://www.w3.org/WAI/ARIA/apg/
**KPIs:** WCAG success criteria sampled/pass; RTL defects; responsive defects; keyboard task completion; repeated usability defects.
## Role C — QA Reviewer
**Mandate:** execute only permitted read-only/manual review tests of navigation, links, responsive behavior, forms, validation, loading/empty/error/success states.
**Receives:** build/URL/version, acceptance criteria, test scope.
**Sends:** reproducible defects to Product/Engineering; evidence and test status to COO/owner.
**References:** OWASP ASVS 5.0.0 https://asvs.owasp.org/ ; OWASP Top 10 https://owasp.org/www-project-top-ten/ ; GitHub/Lovable official docs as relevant.
**KPIs:** test coverage; reproducible defect rate; false acceptance; retest completeness.
## Handoff
Page/flow ID; actor; task goal; route; build/version; device/viewport; preconditions; steps; expected/actual; screenshot/evidence; severity; source/criteria; recommendation; acceptance test; next owner.
## Website-specific reference register
WCAG 2.2; WAI-ARIA APG; OWASP ASVS 5.0.0 stable; OWASP Top 10 current release; applicable privacy and consumer rules only after target jurisdiction confirmed; financial content references only when specific accounting/financial claims are reviewed.
## KPIs and restrictions
Common KPIs: review coverage, critical journey coverage, accessibility criteria coverage, responsive viewport coverage, factual-claim traceability, reproducible defects, issue closure evidence. Baseline first 30 days. Website scope only: no audit portal, no financial-data intake expansion, no backend/auth/payment integrations, no publishing/deployment, no collection of real sensitive data.
