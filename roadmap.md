# Milestone 1
- [x] Add session-only synthetic audit state and workflow rules.
- [x] Add dashboard, searchable clients/engagements and seven engagement tabs.
- [x] Add editable statuses, risks, procedures, tests, evidence, findings and draft reports.
- [x] Preserve existing site, provide English/Arabic workspace and prototype notices.
- [x] Verify rules, existing tests and desktop/mobile workflows; report limitations in AUDIT-MILESTONE-1.md.

# Business X-Ray 360°
- Execution record / سجل اليوم الأول: [2026-11-01 — Day 01](docs/execution/2026-11-01-day-01.md). Cycle: 15 implementation days, then a separate Day 16 review gate.
- [x] Add bilingual offer page with scope, deliverables, process, boundaries and FAQ.
- [x] Add navigation, home and services links without touching audit.
- [x] Verify navigation, preview-only enquiry flow, English/Arabic and mobile layout.

# Business X-Ray question helper
- [x] Add approved-content-only AI answer selection and bilingual on-page question form.
- [x] Keep visitor questions unsaved; send unsupported questions to the existing Contact form.
- [x] Verify live AI answers, handoff, errors and English/Arabic display without altering audit.
# Startup X-Ray intake (prototype, /startup-xray-intake)
- Execution record / سجل اليوم الثاني: [2026-11-02 — Day 02](docs/execution/2026-11-02-day-02.md)
- [x] Stage-first bilingual wizard (idea / pre-revenue / early operations), progress, Back/Continue, review and completion screens.
- [x] "I don't know" on every amount/number; currency choice without conversion; local-only file picker, camera and drag/drop.
- [x] Entry link from Business X-Ray page; focused tests and mobile walkthrough.
- Limitations: nothing is saved or sent; "Save and return" is a non-functional label; files are held in page memory only, never uploaded or read. Real intake needs consent, secure storage, access control and retention rules before use.
# Procedure library (phases 1–2, /audit/library)
- [x] Invitation-only email sign-in at /auth (public sign-up off), /reset-password for invite and reset links; personal workspace created automatically for each new account.
- [x] Database: roles, organizations, procedures (public/private), version history, audit log, public submissions with admin-only approval, copy-to-private.
- [x] Library list with search/filters, detail page, private create/edit/delete, suggest-for-public, admin review queue, fixed copy into demo engagement.
- [ ] First library administrator: assign manually after you create your account (blocked on your account).
- Not done: Google sign-in; engagement snapshots stored in the database (demo engagements stay in memory); category reference tables.
# Audit program builder and saved audit files (approved 2026-11-10)
- [x] Enforce documented solo approval and multi-member separation; bilingual approval history, immutable requests and rollback-only database checks (19/19).
- [ ] Verify two-session approval/membership race and signed-in bilingual approval flow (blocked: test connection lacks Auth privileges; no matching requester session).
- [x] Database: clients, approved programs with fixed procedure copies, saved engagements; workspace-only access; safe repeat-click handling.
- [x] Library: automatic suggestions from filters, multi-select, review and approve program (no library status change).
- [x] Saved audit files list, setup steps with draft saves, client match choice, Complete setup.
- [x] Tests (permission script + unit), build, browser check.
