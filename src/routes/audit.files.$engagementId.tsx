import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { SignInGate } from "@/components/audit/library/SignInGate";
import {
  getAuditFile,
  getProgram,
  getProgramItems,
  listClients,
  listWorkspaces,
  saveAuditFile,
  saveClient,
} from "@/components/audit/library/data";
import { Badge, Field, SectionTitle, useAuditText } from "@/components/audit/shared";
import {
  clientSchema,
  currencies,
  emptyClient,
  engagementSchema,
  missingForCompletion,
  possibleClientMatches,
  type ClientInput,
  type EngagementInput,
} from "@/lib/audit-files";
import { sectors } from "@/lib/procedure-library";

export const Route = createFileRoute("/audit/files/$engagementId")({
  head: () => ({
    meta: [
      { title: "Audit file — CFO Insight audit workspace" },
      {
        name: "description",
        content: "Saved audit file with client, engagement setup and approved program snapshot.",
      },
      { property: "og:title", content: "Audit file — CFO Insight" },
      {
        property: "og:description",
        content: "Client and engagement setup for a saved audit file.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <SignInGate>{(user) => <AuditFile userId={user.id} />}</SignInGate>,
});

type Snap = {
  title_en?: string;
  title_ar?: string;
  objective_en?: string;
  steps?: string[];
  domain?: string;
  process?: string;
  test_type?: string;
};

function AuditFile({ userId }: { userId: string }) {
  const { engagementId } = Route.useParams();
  const t = useAuditText();
  const e = useQuery({
    queryKey: ["audit-file", engagementId],
    queryFn: () => getAuditFile(engagementId),
  });
  const ws = useQuery({ queryKey: ["workspaces", userId], queryFn: listWorkspaces });
  const programId = e.data?.program_id;
  const items = useQuery({
    queryKey: ["program-items", programId],
    queryFn: () => (programId ? getProgramItems(programId) : Promise.resolve([])),
    enabled: !!programId,
  });
  const program = useQuery({
    queryKey: ["program", programId],
    queryFn: () => (programId ? getProgram(programId) : Promise.resolve(null)),
    enabled: !!programId,
  });
  if (e.isLoading)
    return (
      <p role="status" className="text-sm text-muted-foreground">
        {t("Loading…", "جارٍ التحميل…")}
      </p>
    );
  if (e.isError)
    return (
      <p role="alert" className="text-sm text-destructive">
        {e.error.message}
      </p>
    );
  if (!e.data)
    return (
      <div className="rounded-lg border bg-card p-8 text-center text-sm">
        {t(
          "Audit file not found or you do not have access.",
          "ملف التدقيق غير موجود أو لا تملك صلاحية الوصول.",
        )}{" "}
        <Link to="/audit/files" className="text-primary underline">
          {t("Back to saved files", "العودة إلى الملفات")}
        </Link>
      </div>
    );
  const organizationId = e.data.organization_id;
  const canEdit = ws.data?.find((w) => w.id === organizationId)?.can_edit;
  const scope = (program.data?.scope ?? {}) as Record<string, string>;
  return (
    <>
      <SectionTitle
        title={e.data.title || t("Untitled audit file", "ملف تدقيق بلا عنوان")}
        body={t(
          "Saved in your workspace. Workpapers, testing, evidence, findings and reporting for saved files come in a later phase.",
          "محفوظ في مساحة عملك. أوراق العمل والاختبارات والأدلة والملاحظات والتقارير للملفات المحفوظة تأتي في مرحلة لاحقة.",
        )}
        action={
          <div className="flex items-center gap-2">
            <Badge tone={e.data.status === "active" ? "success" : "warning"}>
              {e.data.status === "active"
                ? t("Setup complete", "اكتمل الإعداد")
                : t("Draft", "مسودة")}
            </Badge>
            <Link
              to="/audit/files"
              className="text-sm text-primary underline-offset-2 hover:underline"
            >
              {t("All saved files", "كل الملفات")}
            </Link>
          </div>
        }
      />
      <section
        aria-label={t("Approval history", "سجل المراجعة والاعتماد")}
        className="mb-5 border bg-muted p-4 text-sm"
      >
        <h3 className="font-semibold">{t("Approval history", "سجل المراجعة والاعتماد")}</h3>
        {program.isLoading ? (
          <p role="status">{t("Loading approval history…", "جارٍ تحميل سجل الاعتماد…")}</p>
        ) : program.isError ? (
          <p role="alert">{program.error.message}</p>
        ) : (
          <>
            <p className="mt-1 font-medium">
              {program.data?.approval_type === "self_approval"
                ? t(
                    "Self-approval — solo practitioner exception. This is not independent review.",
                    "اعتماد ذاتي — استثناء الممارس الفردي. لا يمثل مراجعة مستقلة.",
                  )
                : program.data?.approval_type
                  ? t("Approved by a different authorized member.", "اعتمده عضو آخر مخول.")
                  : t(
                      "Historical approval: approval context was not recorded; independent review cannot be inferred.",
                      "اعتماد سابق: لم يُسجَّل سياق الاعتماد؛ لا يمكن افتراض مراجعة مستقلة.",
                    )}
            </p>
            <dl className="mt-2 space-y-1 break-all">
              <div>
                <dt className="inline">{t("Preparer", "المُعدّ")}: </dt>
                <dd className="inline">{program.data?.prepared_by ?? "—"}</dd>
              </div>
              <div>
                <dt className="inline">{t("Approver", "المعتمد")}: </dt>
                <dd className="inline">{program.data?.approved_by ?? "—"}</dd>
              </div>
              <div>
                <dt className="inline">{t("Approved at", "وقت الاعتماد")}: </dt>
                <dd className="inline">
                  {program.data?.approved_at
                    ? new Date(program.data.approved_at).toLocaleString()
                    : "—"}
                </dd>
              </div>
              <div>
                <dt className="inline">
                  {t("Active members at approval", "الأعضاء النشطون وقت الاعتماد")}:{" "}
                </dt>
                <dd className="inline">{program.data?.active_member_count ?? "—"}</dd>
              </div>
              <div>
                <dt className="inline">{t("Recorded reason", "السبب المسجل")}: </dt>
                <dd className="inline">{program.data?.approval_reason ?? "—"}</dd>
              </div>
            </dl>
          </>
        )}
      </section>
      {canEdit ? (
        <Setup engagement={e.data} />
      ) : (
        <p className="mb-6 rounded-lg border bg-card p-4 text-sm text-muted-foreground">
          {t("You have read-only access to this audit file.", "لديك صلاحية قراءة فقط لهذا الملف.")}
        </p>
      )}
      <section className="mt-8">
        <h3 className="mb-1 text-base font-semibold">
          {t("Approved program (fixed copy)", "البرنامج المعتمد (نسخة ثابتة)")}
        </h3>
        <p className="mb-3 text-xs text-muted-foreground">
          {t("Approved", "اعتُمد")}{" "}
          {program.data?.approved_at ? new Date(program.data.approved_at).toLocaleString() : "—"} ·{" "}
          {t("Scope", "النطاق")}:{" "}
          {Object.entries(scope)
            .filter(([, v]) => v)
            .map(([k, v]) => `${k}: ${v}`)
            .join(" · ") || t("no filters", "بلا فلاتر")}
        </p>
        {items.isLoading ? (
          <p role="status" className="text-sm text-muted-foreground">
            {t("Loading…", "جارٍ التحميل…")}
          </p>
        ) : items.isError ? (
          <p role="alert" className="text-sm text-destructive">
            {items.error.message}
          </p>
        ) : (
          <ol className="space-y-2">
            {(items.data ?? []).map((i) => {
              const s = i.snapshot as Snap;
              return (
                <li key={i.id} className="rounded-lg border bg-card p-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <strong>
                      {i.position}. {s.title_en}
                    </strong>
                    <Badge>{i.source_visibility}</Badge>
                    <Badge>v{i.source_version}</Badge>
                    <Badge tone={i.source_review_status === "approved" ? "success" : "warning"}>
                      {i.source_review_status}
                    </Badge>
                  </div>
                  {s.title_ar && (
                    <p className="text-xs text-muted-foreground" dir="rtl">
                      {s.title_ar}
                    </p>
                  )}
                  {s.objective_en && <p className="mt-1 text-sm">{s.objective_en}</p>}
                  {!!s.steps?.length && (
                    <ul className="mt-1 list-disc ps-5 text-xs text-muted-foreground">
                      {s.steps.map((x, n) => (
                        <li key={n}>{x}</li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </>
  );
}

type Eng = NonNullable<Awaited<ReturnType<typeof getAuditFile>>>;
function toForm(e: Eng): EngagementInput {
  const kd = (e.key_dates ?? {}) as { planning?: string; fieldwork?: string; report?: string };
  return {
    client_id: e.client_id ?? "",
    title: e.title,
    engagement_type: (e.engagement_type ?? "") as EngagementInput["engagement_type"],
    period_start: e.period_start ?? "",
    period_end: e.period_end ?? "",
    reporting_currency: e.reporting_currency,
    lead: e.lead,
    team: (e.team ?? []) as string[],
    key_dates: {
      planning: kd.planning ?? "",
      fieldwork: kd.fieldwork ?? "",
      report: kd.report ?? "",
    },
    objectives: e.objectives,
    scope_notes: e.scope_notes,
  };
}

function Setup({ engagement }: { engagement: Eng }) {
  const t = useAuditText();
  const qc = useQueryClient();
  const org = engagement.organization_id;
  const [step, setStep] = useState(1);
  const [v, setV] = useState<EngagementInput>(() => toForm(engagement));
  const [teamText, setTeamText] = useState(v.team.join("\n"));
  const clients = useQuery({ queryKey: ["clients", org], queryFn: () => listClients(org) });
  const [mode, setMode] = useState<"pick" | "new">(v.client_id ? "pick" : "new");
  const [c, setC] = useState<ClientInput>(emptyClient);
  const [err, setErr] = useState("");
  const matches = useMemo(
    () => (mode === "new" ? possibleClientMatches(clients.data ?? [], c.legal_name) : []),
    [clients.data, c.legal_name, mode],
  );
  useEffect(() => {
    setV((x) => ({
      ...x,
      team: teamText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
    }));
  }, [teamText]);
  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["audit-file", engagement.id] });
    qc.invalidateQueries({ queryKey: ["audit-files"] });
  };
  const createClient = useMutation({
    mutationFn: (input: ClientInput) => saveClient(org, null, input),
    onSuccess: (id) => {
      qc.invalidateQueries({ queryKey: ["clients", org] });
      setV((x) => ({ ...x, client_id: id }));
      setMode("pick");
      setC(emptyClient);
      toast.success(t("Client saved to this workspace", "حُفظ العميل في هذه المساحة"));
    },
    onError: (e) => toast.error(e.message),
  });
  const save = useMutation({
    mutationFn: (complete: boolean) => saveAuditFile(engagement.id, v, complete),
    onSuccess: (_d, complete) => {
      refresh();
      toast.success(
        complete ? t("Setup complete", "اكتمل الإعداد") : t("Draft saved", "حُفظت المسودة"),
      );
    },
    onError: (e) => toast.error(e.message),
  });
  function check(complete: boolean) {
    const p = engagementSchema.safeParse(v);
    if (!p.success) {
      setErr(p.error.issues[0]?.message ?? "Invalid");
      return;
    }
    if (complete) {
      const m = missingForCompletion(v);
      if (m.length) {
        setErr(t(`Still missing: ${m.join(", ")}`, `ما زال ناقصًا: ${m.join("، ")}`));
        return;
      }
    }
    setErr("");
    save.mutate(complete);
  }
  function addClient() {
    const p = clientSchema.safeParse(c);
    if (!p.success) {
      setErr(p.error.issues[0]?.message ?? "Invalid");
      return;
    }
    setErr("");
    createClient.mutate(p.data);
  }
  const inp = (k: keyof EngagementInput, label: string, type = "text") => (
    <Field label={label}>
      <input
        type={type}
        className="audit-input"
        value={v[k] as string}
        onChange={(e) => setV({ ...v, [k]: e.target.value })}
      />
    </Field>
  );
  const cin = (k: keyof Omit<ClientInput, "contacts">, label: string) => (
    <Field label={label}>
      <input
        className="audit-input"
        value={c[k]}
        onChange={(e) => setC({ ...c, [k]: e.target.value })}
      />
    </Field>
  );
  const steps = [
    t("Client", "العميل"),
    t("Engagement", "المهمة"),
    t("Team & dates", "الفريق والتواريخ"),
  ];
  return (
    <section
      aria-label={t("Audit file setup", "إعداد ملف التدقيق")}
      className="rounded-lg border bg-card p-4 md:p-6"
    >
      <ol className="mb-5 flex flex-wrap gap-2">
        {steps.map((s, i) => (
          <li key={s}>
            <Button
              size="sm"
              variant={step === i + 1 ? "default" : "outline"}
              aria-current={step === i + 1 ? "step" : undefined}
              onClick={() => setStep(i + 1)}
            >
              {i + 1}. {s}
            </Button>
          </li>
        ))}
      </ol>
      {step === 1 && (
        <div className="space-y-4">
          <div className="flex gap-2">
            <Button
              size="sm"
              variant={mode === "pick" ? "default" : "outline"}
              onClick={() => setMode("pick")}
            >
              {t("Use existing client", "عميل موجود")}
            </Button>
            <Button
              size="sm"
              variant={mode === "new" ? "default" : "outline"}
              onClick={() => setMode("new")}
            >
              {t("New client", "عميل جديد")}
            </Button>
          </div>
          {mode === "pick" ? (
            <Field label={t("Client", "العميل")}>
              <select
                className="audit-input"
                value={v.client_id}
                onChange={(e) => setV({ ...v, client_id: e.target.value })}
              >
                <option value="">
                  {clients.isLoading
                    ? t("Loading…", "جارٍ التحميل…")
                    : t("Select a client", "اختر عميلًا")}
                </option>
                {(clients.data ?? []).map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.legal_name}
                    {x.country ? ` · ${x.country}` : ""}
                  </option>
                ))}
              </select>
            </Field>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {cin("legal_name", t("Legal name *", "الاسم القانوني *"))}
              <Field label={t("Industry", "القطاع")}>
                <select
                  className="audit-input"
                  value={c.industry}
                  onChange={(e) => setC({ ...c, industry: e.target.value })}
                >
                  <option value="">—</option>
                  {sectors.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </Field>
              {cin(
                "registration_no",
                t("Commercial registration no. (optional)", "رقم السجل التجاري (اختياري)"),
              )}
              {cin("tax_id", t("Tax / VAT no. (optional)", "الرقم الضريبي (اختياري)"))}
              {cin("country", t("Country", "الدولة"))}
              {cin("address", t("Address", "العنوان"))}
              <div className="md:col-span-2">
                <p className="mb-2 text-sm font-medium">
                  {t("Contacts (business contact details only)", "جهات الاتصال (بيانات عمل فقط)")}
                </p>
                {c.contacts.map((ct, i) => (
                  <div key={i} className="mb-2 grid gap-2 md:grid-cols-5">
                    {(["name", "role", "email", "phone"] as const).map((k) => (
                      <input
                        key={k}
                        aria-label={k}
                        placeholder={k}
                        className="audit-input"
                        value={ct[k]}
                        onChange={(e) =>
                          setC({
                            ...c,
                            contacts: c.contacts.map((x, j) =>
                              j === i ? { ...x, [k]: e.target.value } : x,
                            ),
                          })
                        }
                      />
                    ))}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setC({ ...c, contacts: c.contacts.filter((_, j) => j !== i) })}
                    >
                      {t("Remove", "إزالة")}
                    </Button>
                  </div>
                ))}
                <Button
                  size="sm"
                  variant="outline"
                  disabled={c.contacts.length >= 10}
                  onClick={() =>
                    setC({
                      ...c,
                      contacts: [...c.contacts, { name: "", role: "", email: "", phone: "" }],
                    })
                  }
                >
                  {t("Add contact", "إضافة جهة اتصال")}
                </Button>
              </div>
              {matches.length > 0 && (
                <div
                  role="status"
                  className="md:col-span-2 rounded-md border border-amber-500/40 bg-amber-500/10 p-3 text-sm"
                >
                  <p className="font-medium">
                    {t(
                      "Possible existing clients in this workspace:",
                      "عملاء محتملون موجودون في هذه المساحة:",
                    )}
                  </p>
                  <ul className="mt-1 space-y-1">
                    {matches.map((m) => (
                      <li key={m.id}>
                        {m.legal_name}
                        {m.country ? ` · ${m.country}` : ""}{" "}
                        <Button
                          size="sm"
                          variant="link"
                          onClick={() => {
                            setV({ ...v, client_id: m.id });
                            setMode("pick");
                          }}
                        >
                          {t("Use this client", "استخدم هذا العميل")}
                        </Button>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-1 text-xs">
                    {t(
                      "Or continue to create a new, separate client.",
                      "أو تابع لإنشاء عميل جديد منفصل.",
                    )}
                  </p>
                </div>
              )}
              <p className="md:col-span-2 text-xs text-muted-foreground">
                {t(
                  "Saved in this workspace, visible only to its members. Avoid entering personal identity numbers or data you do not need.",
                  "يُحفظ في هذه المساحة ويظهر لأعضائها فقط. تجنّب إدخال أرقام هوية شخصية أو بيانات لا تحتاجها.",
                )}
              </p>
              <div className="md:col-span-2">
                <Button disabled={createClient.isPending} onClick={addClient}>
                  {createClient.isPending
                    ? t("Saving…", "جارٍ الحفظ…")
                    : matches.length
                      ? t("Create as new client anyway", "إنشاء كعميل جديد رغم ذلك")
                      : t("Save client", "حفظ العميل")}
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
      {step === 2 && (
        <div className="grid gap-3 md:grid-cols-2">
          {inp("title", t("Engagement title *", "عنوان المهمة *"))}
          <Field label={t("Audit type *", "نوع التدقيق *")}>
            <select
              className="audit-input"
              value={v.engagement_type}
              onChange={(e) =>
                setV({
                  ...v,
                  engagement_type: e.target.value as EngagementInput["engagement_type"],
                })
              }
            >
              <option value="">—</option>
              <option value="external">{t("External", "خارجي")}</option>
              <option value="internal">{t("Internal", "داخلي")}</option>
            </select>
          </Field>
          {inp("period_start", t("Period start *", "بداية الفترة *"), "date")}
          {inp("period_end", t("Period end *", "نهاية الفترة *"), "date")}
          <Field label={t("Reporting currency *", "عملة التقرير *")}>
            <select
              className="audit-input"
              value={v.reporting_currency}
              onChange={(e) => setV({ ...v, reporting_currency: e.target.value })}
            >
              <option value="">—</option>
              {currencies.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </Field>
          <Field label={t("Objectives", "الأهداف")}>
            <textarea
              className="audit-input min-h-24"
              value={v.objectives}
              onChange={(e) => setV({ ...v, objectives: e.target.value })}
            />
          </Field>
          <Field label={t("Scope notes", "ملاحظات النطاق")}>
            <textarea
              className="audit-input min-h-24"
              value={v.scope_notes}
              onChange={(e) => setV({ ...v, scope_notes: e.target.value })}
            />
          </Field>
        </div>
      )}
      {step === 3 && (
        <div className="grid gap-3 md:grid-cols-2">
          {inp("lead", t("Engagement lead *", "قائد المهمة *"))}
          <Field label={t("Team members (one per line)", "أعضاء الفريق (سطر لكل عضو)")}>
            <textarea
              className="audit-input min-h-24"
              value={teamText}
              onChange={(e) => setTeamText(e.target.value)}
            />
          </Field>
          {(["planning", "fieldwork", "report"] as const).map((k) => (
            <Field
              key={k}
              label={
                {
                  planning: t("Planning date", "تاريخ التخطيط"),
                  fieldwork: t("Fieldwork start", "بدء العمل الميداني"),
                  report: t("Report due", "موعد التقرير"),
                }[k]
              }
            >
              <input
                type="date"
                className="audit-input"
                value={v.key_dates[k]}
                onChange={(e) => setV({ ...v, key_dates: { ...v.key_dates, [k]: e.target.value } })}
              />
            </Field>
          ))}
        </div>
      )}
      {err && (
        <p role="alert" className="mt-4 text-sm text-destructive">
          {err}
        </p>
      )}
      <div className="mt-6 flex flex-wrap justify-between gap-2">
        <div className="flex gap-2">
          <Button variant="outline" disabled={step === 1} onClick={() => setStep(step - 1)}>
            {t("Back", "السابق")}
          </Button>
          <Button variant="outline" disabled={step === 3} onClick={() => setStep(step + 1)}>
            {t("Next", "التالي")}
          </Button>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" disabled={save.isPending} onClick={() => check(false)}>
            {t("Save draft", "حفظ المسودة")}
          </Button>
          <Button disabled={save.isPending} onClick={() => check(true)}>
            {engagement.status === "active"
              ? t("Save changes", "حفظ التغييرات")
              : t("Complete setup", "إكمال الإعداد")}
          </Button>
        </div>
      </div>
    </section>
  );
}
