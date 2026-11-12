<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep the audit product under `/audit` with its own scoped shell and CSS tokens; the advisory pages must remain intact.
- Keep synthetic demo engagement state in the audit layout's React provider (never browser storage or a backend) so reload discards it; saved audit files, clients and approved programs live in the database, created and edited only through security-definer functions with workspace-membership checks, because the owner approved persistent client/engagement records.
- Procedure library access is enforced by database policies and security-definer functions (ownership, versioning, publishing); the UI never decides permissions, and public publishing happens only through administrator review.
- Derive dashboard and draft-report counts from the shared engagement model so workflow changes stay consistent across views.
- Use a manual reviewer-determined sampling worksheet, not an implied statistical calculator, to avoid unsupported sample-size conclusions.
- Keep the Business X-Ray offer in its own advisory route with shared bilingual copy and a reusable discovery teaser; reuse the existing enquiry routes without adding submission handling.
- Business X-Ray AI selects a strict approved-answer topic; render only existing bilingual page text, never generated advice. Keep questions ephemeral and persist only server-private availability/throttle state to prevent repeated blocked AI calls.
- Database grants are explicit least-privilege per migration (schema defaults no longer auto-grant anon/authenticated); browsers get SELECT only, plus direct writes only on private procedures, so all other writes stay inside membership-checked definer functions.
- Audit approval uses immutable database-prepared requests, version checks and a shared membership/Auth advisory lock; a monotonic organization latch prevents regaining solo approval by temporarily disabling colleagues.
