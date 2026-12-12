# Security remediation record — 2026-12-12

## Incident
A tracked `.env` file was present in the public repository history and on the `security/env-ignore-template` branch.

## Actions completed
- Deleted `.env` from the default `main` branch.
- Deleted `.env` from `security/env-ignore-template`.
- Verified that `.gitignore` on both branches contains:
  - `.env`
  - `.env.*`
  - `!.env.example`
- Kept the safe, empty `.env.example` template.
- Added a CI guard that fails when an environment file (other than `.env.example`) is tracked.
- Did not copy, print, or reproduce environment values in this record.

## Scope of review
The historical file's variable names were limited to Supabase project identifiers, project URLs, and fields explicitly named as publishable keys. A scoped search of the current default-branch code did not find references named `SUPABASE_SERVICE_ROLE_KEY`, `service_role`, `SUPABASE_SECRET`, `DATABASE_URL`, `JWT_SECRET`, `SUPABASE_ACCESS_TOKEN`, `PRIVATE_KEY`, or `SECRET_KEY`.

This is not proof that every historical object, fork, cache, or external copy is clean. The file was publicly reachable while it existed in repository history. Supabase publishable keys are designed for client exposure; their safety depends on correct Row Level Security and database grants. The repository contains least-privilege and anonymous-access revocation migrations, but this remediation did not execute live database tests.

## Remaining exposure controls
- The repository remains public. The connected GitHub actions available to this execution can modify files and branches, but do not expose a repository-visibility setting operation.
- The deleted file remains in Git commit history. The available file operations do not provide a safe history-rewrite operation across all refs. Do not treat deletion from the latest tree as history erasure.
- No private credential was identified by the scoped checks, so no production key was rotated as part of this file-only remediation.
- If any value in the historical file is later confirmed to be a private credential, revoke/rotate it at its issuing provider immediately and then perform a coordinated history purge of all affected refs, forks, and cached copies.

## Verification
- Default branch: `.env` absent; `.env.example` retained.
- Security branch: `.env` absent.
- `.gitignore`: environment-file exclusions present on both branches.
- External messages, deployments, and paid services: none.
