# CFO Insight Website — User-Journey Review

**Review date:** 2026-12-30  
**Branch:** `review/cfo-website-journeys-2026-12-30`  
**Baseline:** `main` at `2b7a66f4cc213341000f97108d39fcf1bbae148d`  
**Review type:** Read-only source inspection  
**Scope:** Existing public website journeys and preview-state disclosures only.  
**Not performed:** Browser/device execution, visual regression, automated test execution, database inspection, external-service calls, or application code changes.

## Executive result

The source describes a coherent public website shell with English/Arabic content, core navigation, service information, enquiry routes, and explicit prototype disclosures. The principal current journey limitation is that the contact and client-brief flows are browser-only demonstrations: they validate input and show a simulated completion state, but do not transmit or persist submissions. The source tells visitors this clearly.

No application behavior is marked PASS from source inspection alone. Runtime and responsive/accessibility verification remain NOT_RUN.

## Journey review

| Journey | Source evidence | Source-level assessment |
|---|---|---|
| First visit / home | `src/routes/index.tsx` | Clear proposition, audience groups, service summary, process explanation and primary links to the brief and services. English/Arabic copy exists. Runtime navigation and visual hierarchy remain NOT_RUN. |
| Primary navigation | `src/components/site/Layout.tsx` | Desktop and mobile navigation are present; mobile menu exposes expanded state, closes on Escape and closes after selecting a route. Keyboard focus order, screen-reader behavior and small-screen layout remain NOT_RUN. |
| Services | `src/routes/services.tsx`, `src/lib/services` | Service descriptions are explicitly presented as general/editable draft copy. Confirm final service wording and scope before relying on it commercially. |
| Who we help | `src/routes/industries.tsx` | Four audience groups are presented in both languages. Content is generic and editable; no runtime or content-owner approval is evidenced. |
| About | `src/routes/about.tsx` | Biography, name, role and credentials remain visible placeholders. No fabricated credentials were found in the inspected page source. |
| Insights | `src/routes/insights.index.tsx` | Search and category filtering are implemented in client state; demo articles are labelled as samples in both languages. Search behavior and article routes were not executed. |
| Contact | `src/routes/contact.tsx` | Validation and simulated completion state are present. The page explicitly says messages are not sent or stored in this preview. No delivery integration is evidenced. |
| Client brief | `src/routes/client-brief.tsx` | Three-step form, per-step validation and consent checkbox are present. The page warns users not to enter confidential financial data and states that nothing is transmitted or saved. No secure intake/storage exists in the inspected implementation. |
| Public client sign-in / account preview | `src/routes/login.tsx`, `src/routes/account.tsx` | These two public pages clearly state sign-in is not active in the displayed journey and that no client data is loaded/stored; the sign-in form only validates fields locally and the account page is a static layout preview. This does not certify other invitation or password-recovery routes. |
| Privacy / terms | `src/routes/privacy.tsx`, `src/routes/terms.tsx` | Both are visibly draft templates with unresolved placeholders. They are not complete legal documents. |

## Findings and recommended handling

### F1 — Contact and client-brief completion is simulated
**Severity:** High for any expectation of live enquiry handling; not a defect if the site remains a clearly labelled preview.  
**Evidence:** Contact handler validates then changes local UI state after a timeout; the page says no message was transmitted. Client brief similarly advances through local state and displays a preview completion message without persistence.  
**Recommendation:** Preserve the current disclosure. Before treating either journey as an operational intake channel, implement an approved delivery/storage path with data minimization, access controls, retention rules, spam protection and tested failure handling. Do not collect real confidential financial data through the current preview.

### F2 — Privacy and terms content is incomplete
**Severity:** High before collecting real personal or financial information.  
**Evidence:** `src/routes/privacy.tsx` and `src/routes/terms.tsx` contain bracketed placeholders for collection purposes, storage, retention, rights, contact details, engagement terms and governing law.  
**Recommendation:** Keep the pages labelled as drafts and have the final content reviewed for the actual operating jurisdictions and data flows before any live collection.

### F3 — Public contact/profile details remain placeholders
**Severity:** Medium.  
**Evidence:** About page and site footer use placeholder founder details, email, phone and office location.  
**Recommendation:** Supply and verify approved public-facing details; do not invent contact or qualification claims.

### F4 — Arabic preference is applied after initial render
**Severity:** Low / UX risk.  
**Evidence:** `LangProvider` reads saved language from local storage in a client effect and updates the document language/direction in a separate effect; the root HTML shell initially declares English/LTR.  
**Recommendation:** Test first-load and returning Arabic sessions for direction/layout flash. If observed, use a hydration-safe language initialization strategy. This is a source-level risk, not a confirmed runtime defect.

### F5 — Client-brief validation feedback needs an accessibility check
**Severity:** Medium.  
**Evidence:** Client-brief fields set `aria-invalid` and `aria-describedby` and render field-level error text, but the inspected form has no form-level live error summary or explicit focus movement to the first invalid field. The contact form does use a form-level `role="alert"` for validation failure.  
**Recommendation:** Verify actual screen-reader announcements and keyboard behavior. If errors are not announced predictably, add an accessible error summary/live region and focus the first invalid field after validation.

### F6 — Responsive and accessibility behavior is not yet evidenced
**Severity:** Medium until tested.  
**Evidence:** Source includes semantic landmarks, labels, error text, skip link and mobile navigation state. Source inspection cannot prove actual focus visibility, contrast, keyboard flow, zoom behavior, RTL alignment or assistive-technology output.  
**Recommendation:** Run a browser/device checklist on desktop and mobile in both languages, including keyboard-only and 200% zoom checks, then attach screenshots or recordings to the exact tested commit.

## Evidence boundaries

- Read-only inspection of the files listed above; no source changes to the application.
- No browser session or real form submission was executed.
- No external email, database, authentication or payment service was called. Separate invitation/password-recovery routes were not included in this bounded public-journey review.
- No production or customer data was accessed.
- No claim of legal compliance, security clearance, production readiness or successful end-to-end operation is made.

## Acceptance checklist for the next journey-validation pass

- [ ] Home-to-services and home-to-client-brief navigation works on desktop and mobile.
- [ ] All public routes load directly and have a working route back to Home.
- [ ] Contact form validation, error announcement and preview disclosure behave correctly.
- [ ] Client brief preserves entered values while navigating between steps and enforces consent.
- [ ] English/Arabic switching updates content, document language and direction without visible layout flash.
- [ ] Keyboard navigation, visible focus, contrast, screen-reader labels and 200% zoom are checked.
- [ ] Privacy/terms placeholders and public contact/profile placeholders are resolved by the content owner before real data collection.
- [ ] Exact commit, browser/device, screenshots and results are recorded.

**Disposition:** Source review completed; runtime journey verification remains **NOT_RUN**. This report proposes no application-code change.


## Source freshness limitation

The AI Control Tower's later CFO app SHA `d91bfe18678d05177aa655c3a1212da1d0b40f1e` was not found by exact-commit lookup in this repository or connected GitHub search. This review is limited to the connected repository baseline `2b7a66f4cc213341000f97108d39fcf1bbae148d` and is not verified against that later app state. No Lovable project or database was accessed as part of this source-only review.
