# Plan: scope-driven procedure suggestions, approved audit program, and saved audit file

## Decision needed before building
The project's current rules say audit engagements are synthetic, kept only in page memory, and lost on reload; only the procedure library is saved. This feature saves real engagements and client records. Building it means replacing that rule, so it needs your explicit yes. Safe default if approved:
- Saved ("live") engagements sit beside the existing demo engagements without replacing them. Demo engagements stay in memory and keep their current tabs.
- Saved engagements are only visible after sign-in, and the "no real client data" warning stays until a separate security review approves real data.

Other ambiguities, with recommended defaults:
1. **"Client/industry" filter.** The library has no client field; it filters on sector. Default: use sector as the industry filter, and do not filter by client (clients are created after approval).
2. **Draft procedures.** Default: suggestions include approved public procedures plus the workspace's own private procedures in any status except retired. Each one is labelled "Draft — not approved" where that applies, and drafts can't be selected unless they are confirmed with a warning.
3. **Matching.** Default: a strict match on the chosen filters, shown first. Then an optional "broader matches" section that ignores empty filters and includes "General" sector items. Nothing is ever invented or generated.
4. **Who approves a program.** Default: workspace owner or editor; viewers can only see it.
5. **Tax/registration IDs.** Default: optional free-text fields with a "do not enter real identifiers in this prototype" note. Nothing beyond the fields you listed.

## Current state (inspected)
- `/audit/library` (`src/routes/audit.library.index.tsx`) lists procedures with search and domain/process/sector/test-type filters through `matchesFilters` (`src/lib/procedure-library.ts`). Data access is in `src/components/audit/library/data.ts`.
- Tables: organizations, organization_members (owner/editor/viewer), user_roles, procedures (public/private, version, review_status), procedure_versions, public_submissions, audit_log, with RLS and security-definer functions (`is_org_member`, `can_edit_org`, `ensure_personal_organization`, `copy_procedure_to_private`).
- The only "engagement" today is the in-memory demo model (`AuditContext`). `snapshotForEngagement` copies one procedure into a demo engagement.
- The public library has no rows, so suggestions will often be empty.

## Phase 1 — Database foundation
New tables (each gets RLS, an authenticated-only grant and no anonymous access):
- **audit_clients**: organization_id, legal_name, registration_no, tax_id, industry (sector list), country, address, contacts (JSON list of name/role/email/phone), created_by, timestamps. Unique on (organization_id, lower(legal_name)) to avoid duplicates.
- **audit_programs**: organization_id, scope (JSON of the chosen filters), status (draft/approved), approved_by, approved_at, idempotency_key (unique per organization), created_by, timestamps.
- **audit_program_items**: program_id, source_procedure_id, source_visibility (public/private), source_version, source_review_status, snapshot (full procedure content as JSON), position. These rows can never be updated or deleted after approval.
- **audit_engagements**: organization_id, client_id (optional while in draft), program_id (unique, so one engagement per program), title, engagement_type (external/internal), period_start, period_end, reporting_currency, lead, team (JSON), key_dates (JSON), objectives, scope_notes, status (draft/active), created_by, updated_by, timestamps.

Database functions (security definer, caller identity taken from the session):
- `approve_audit_program(_org, _scope, _procedure_ids[], _idempotency_key)`:
  - checks `can_edit_org`;
  - re-reads each procedure under RLS rules (public must be approved; private must be in the same organization);
  - in one transaction, creates the program, item snapshots and a draft engagement;
  - on a repeated key, returns the existing engagement instead of creating another;
  - writes to audit_log;
  - never changes the source procedures.
- `save_engagement_draft(...)` and `complete_engagement_setup(...)`: validate the date order and required fields on completion, link or create the client (reusing a match on the same name), and log the change.

Policies:
- Read access for organization members.
- Direct insert/update only through the functions above; no direct writes to program items.
- Guard triggers block changes to organization, created_by and snapshots, matching the existing `procedures_guard` pattern.

## Phase 2 — Suggestions and program approval UI (`/audit/library`)
- A new "Build audit program" panel reuses the existing filter state, so the list updates instantly with no search button.
- Each suggestion shows a source badge (public approved / private / draft), version, domain/process/test type and a checkbox.
- A sticky selection bar shows the count and leads to a review dialog with the selected list and their versions. The user removes items or confirms there.
- Confirm calls the approve function with a generated idempotency key. The button is disabled while saving, and a retry reuses the same key.
- Empty states:
  - no library data at all: explains how to create a private procedure, or submit one for admin approval;
  - no match: offers "clear filters" and the broader matches.
- Loading and error states, and an Arabic/English RTL-aware layout, follow the existing `useAuditText` pattern.

## Phase 3 — Engagement setup flow
- A new route `/audit/files/$engagementId/setup`: a three-step form (Client → Engagement → Team and dates), with "Save draft" at every step and "Complete setup" at the end.
- The client step either picks an existing workspace client or creates a new one.
- A new route `/audit/files` lists saved engagements: status, client, period, number of procedures and last updated.
- A new route `/audit/files/$engagementId` shows the overview and the read-only approved program snapshot, plus placeholders for workpapers, testing, evidence, findings, review and reports (not built now).
- The audit sidebar gets a "Saved audit files" link; the demo engagements remain unchanged.

## Validation
Zod schemas for the client and engagement match the database checks:
- Required on completion: legal name, title, type, period dates with end after start, and currency (SAR/AED/EGP/USD/EUR/other).
- Drafts accept partial data.

## Tests
- Unit tests: suggestion matching (strict, broader, empty library), draft labelling, form schemas and date order.
- A database permission script, rolled back after running, with two workspaces and owner/editor/viewer users. It checks:
  - a viewer cannot approve;
  - another workspace cannot read or approve clients, programs or engagements;
  - a draft public procedure, or another workspace's private procedure, is rejected;
  - a repeated idempotency key returns the same engagement;
  - snapshots cannot be changed;
  - source procedure status and version are unchanged;
  - anonymous users are denied;
  - an audit log entry is written.
- Typecheck, build, the focused Vitest files, and a Playwright walkthrough with simulated responses plus a signed-in check if a session is available.

## Non-goals
Workpapers, test execution, evidence upload, findings, review, reporting, AI suggestions, client portal access, importing PDF or KnowledgeLeader content, changes to advisory pages, publishing or deploying, and broad refactors or formatting.

## Technical notes
- Migration added through the database migration tool; types regenerated.
- AGENTS.md: replace the "demo engagements in memory only" rule with a rule that keeps demo engagements in memory and saves live audit files to the database, only after your approval.
- Files touched: `src/routes/audit.library.index.tsx`, `src/lib/procedure-library.ts`, `src/components/audit/library/data.ts`, `src/components/audit/AuditShell.tsx` (sidebar link), plus new `src/components/audit/program/*`, `src/lib/audit-files.ts`, `src/routes/audit.files.*.tsx`, tests under `src/test/` and `supabase/tests/`.
