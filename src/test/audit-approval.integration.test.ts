// Opt-in database integration tests. Never commit fixtures; SQL transaction always rolls back.
// Run: AUDIT_DB_TESTS=1 bunx vitest run src/test/audit-approval.integration.test.ts
// The existing sandbox database connection is read inside the test, never printed.
import { readFileSync } from "node:fs";
import postgres from "postgres";
import { describe, it, expect } from "vitest";

describe.skipIf(process.env["AUDIT_DB_TESTS"] !== "1")("database audit approval policy", () => {
  it("enforces approval, membership, immutable history and isolation using rollback-only fixtures", async () => {
    const url = process.env["SUPABASE_DB_URL"];
    if (!url) throw new Error("Test database connection unavailable");
    const sql = postgres(url, { max: 1 });
    let results: { name: string; ok: boolean }[] = [];
    try {
      await sql.begin(async (tx) => {
        const queries = readFileSync("supabase/tests/audit_approval_policy.sql", "utf8");
        await tx.unsafe(queries, [], { prepare: false });
        results = await tx<{ name: string; ok: boolean }[]>`SELECT * FROM approval_checks`;
        throw new Error("ROLLBACK_FIXTURES");
      });
    } catch (e) {
      if (!(e instanceof Error) || e.message !== "ROLLBACK_FIXTURES") throw e;
    } finally {
      await sql.end();
    }
    expect(results.length).toBeGreaterThanOrEqual(20);
    for (const row of results) expect(row.ok, row.name).toBe(true);
    console.log(`${results.length}/${results.length} rollback-only policy checks passed`);
  });

  it("serializes membership changes against simultaneous approval and rejects stale isolation", async () => {
    const url = process.env["SUPABASE_DB_URL"];
    if (!url) throw new Error("Test database connection unavailable");
    const first = postgres(url, { max: 1 });
    const second = postgres(url, { max: 1 });
    try {
      await first.begin(async (tx) => {
        // The account and automatic membership are uncommitted. Their triggers hold the same lock as approval.
        await tx`INSERT INTO auth.users(id,email,aud,role,email_confirmed_at) VALUES(gen_random_uuid(),'race-'||gen_random_uuid()||'@approval.invalid','authenticated','authenticated',now())`;
        let blocked = false;
        try {
          await second.begin(async (concurrent) => {
            await concurrent`SET LOCAL lock_timeout='200ms'`;
            await concurrent`SELECT public.approve_audit_program(gen_random_uuid(),'{}',ARRAY[gen_random_uuid()],gen_random_uuid(),true,'Race')`;
          });
        } catch (e) {
          blocked = (e as { code?: string }).code === "55P03";
        }
        expect(blocked).toBe(true);
        throw new Error("ROLLBACK_RACE");
      });
    } catch (e) {
      if (!(e instanceof Error) || e.message !== "ROLLBACK_RACE") throw e;
    } finally {
      await first.end();
      await second.end();
    }
    const sql = postgres(url, { max: 1 });
    try {
      await expect(
        sql.begin("isolation level repeatable read", async (tx) => {
          await tx`SELECT public.approve_audit_program(gen_random_uuid(),'{}',ARRAY[gen_random_uuid()],gen_random_uuid(),true,'Stale')`;
        }),
      ).rejects.toThrow("Approval requires read committed isolation");
      const [remaining] =
        await sql`SELECT count(*)::integer AS n FROM auth.users WHERE email LIKE '%@approval.invalid'`;
      expect(remaining?.["n"]).toBe(0);
    } finally {
      await sql.end();
    }
  });
});
