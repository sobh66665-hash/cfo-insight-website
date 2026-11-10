# خطة: مكتبة إجراءات التدقيق العامة والخاصة (المرحلتان 1 و2)

## ما تم التحقق منه قبل الخطة
- لا يوجد تسجيل دخول فعلي: صفحة `/login` نموذج عرض فقط، ولا يوجد مسار محمي `_authenticated`، ولا جدول مستخدمين/مؤسسات/أدوار.
- البنية الجاهزة فقط: عميل الخادم `requireSupabaseAuth` وإرفاق رمز الجلسة في `src/start.ts` (غير مستخدمَين حتى الآن لأي بيانات تدقيق).
- قاعدة البيانات تحتوي `business_xray_ai_guard` فقط (مغلق، لن يُمس).
- مهام التدقيق التجريبية في ذاكرة React بمعرّفات نصية (`atlas` ...)، وقاعدة AGENTS.md تمنع حفظ بيانات التدقيق في الخادم.

## قرارات مطلوبة منك قبل البناء
1. **تفعيل تسجيل الدخول** (بريد/كلمة مرور + Google؟) — شرط لأي بيانات حقيقية. بدونه لا تُبنى المرحلة 2 إلا كواجهة تجريبية محلية.
2. **نموذج الملكية**: إجراءات خاصة للمستخدم فقط، أم للمؤسسة (يتطلب جداول مؤسسات وعضوية ودعوات)؟ الاقتراح: بناء الجداول بعمود `organization_id` من البداية، مع مؤسسة شخصية تُنشأ تلقائيًا لكل مستخدم.
3. **تعيين مسؤول المكتبة العامة الأول**: يتم يدويًا مني عبر أمر قاعدة بيانات بعد تسجيلك، لا عبر الواجهة.
4. **تعديل قاعدة AGENTS.md**: السماح بحفظ المكتبة في الخادم مع إبقاء المهام التجريبية في الذاكرة. لقطات الإجراءات المضافة لمهمة ستُحفظ فقط لمهام حقيقية مستقبلًا؛ للمهام التجريبية تبقى في الذاكرة.
5. سياسة المصادر والتراخيص المسموح بها (المحتوى من KnowledgeLeader مستبعد حتى مراجعة الحقوق).

## المرحلة 1 — الأساس والبيانات

### الجداول (في public)
- `organizations` (id, name, created_by, created_at)
- `organization_members` (org_id, user_id, role: owner|editor|viewer, unique(org_id,user_id))
- `user_roles` (user_id → auth.users, role enum `app_role`: library_admin|library_reviewer) + دالة `has_role()` security definer
- `procedure_categories` (id, kind: domain|process|sector|test_type, code unique per kind, name_en, name_ar)
- `procedures` — جدول واحد بعمود `visibility` (public|private):
  - id, visibility, organization_id (null للعام، إلزامي للخاص — CHECK)
  - title_en/ar, objective_en/ar, evidence_required_en/ar, assertion, test_type
  - source_type (original|derived|licensed), source_reference, source_procedure_id (FK ذاتي), license_name, license_notes
  - review_status (draft|in_review|approved|retired)، version int، is_current
  - created_by, updated_by, created_at, updated_at (trigger)
- `procedure_steps` (procedure_id, position, text_en/ar, unique(procedure_id, position))
- `procedure_category_links` (procedure_id, category_id) PK مركب
- `procedure_risks` (procedure_id, risk_title_en/ar, assertion, level)
- `procedure_versions` (procedure_id, version, snapshot jsonb, changed_by, changed_at) — تُملأ بـ trigger فقط
- `public_submissions` (id, proposed_snapshot jsonb, target_procedure_id null, submitted_by, org_id, status: pending|approved|rejected, reviewer_id, reviewer_note, timestamps)
- `engagement_procedure_snapshots` (id, organization_id, engagement_ref text، source_procedure_id، source_version، snapshot jsonb ثابت، created_by, created_at) — بلا UPDATE
- `audit_log` (actor, action, table_name, row_id, at, details jsonb) — يُكتب بـ triggers فقط، لا يقرؤه إلا المسؤول

### الحماية (RLS، أقل صلاحية)
- كل الجداول: RLS مفعّل + GRANT صريح لـ authenticated و service_role فقط؛ لا شيء لـ anon.
- `created_by`/`updated_by` تُعيَّن بـ trigger من `auth.uid()`؛ تُتجاهل قيمة العميل.
- العام: قراءة لأي مستخدم مسجل عندما `approved`؛ لا INSERT/UPDATE/DELETE مباشر لأي مستخدم عادي. النشر فقط عبر دالة `approve_submission()` security definer تتحقق من `has_role(auth.uid(),'library_admin')`.
- الخاص: قراءة/تعديل فقط إن كان المستخدم عضوًا في `organization_id` (دالة `is_org_member()` security definer، والتعديل لـ owner/editor). تغيير `organization_id` أو `visibility` ممنوع بـ trigger.
- الاقتراحات: المقدّم يرى اقتراحاته فقط ولا يغير `status`؛ المراجع/المسؤول يقرأ الكل ويحكم عبر الدالة.
- `user_roles` و`organization_members`: لا كتابة من العميل؛ الإضافة عبر دوال مُتحقَّقة أو يدويًا.
- النسخ إلى الخاص عبر دالة `copy_to_private(procedure_id, org_id)` تتحقق من العضوية وتحفظ `source_procedure_id` و`version`.

### الفهارس والقيود
- فهارس على (visibility, review_status)، organization_id، source_procedure_id، category links، وفهرس بحث نصي على العناوين بالعربية والإنجليزية.
- CHECK: طول العناوين، version ≥ 1، اتساق visibility/organization_id.
- لا محتوى افتراضي في المكتبة؛ التصنيفات فقط قد تُضاف كقائمة مرجعية إن وافقت.

### استراتيجية الترحيل
- ترحيلات إضافية فقط (لا حذف ولا تعديل لجداول قائمة)، على دفعات: (1) الأدوار والمؤسسات، (2) المكتبة والخطوات والتصنيفات، (3) الإصدارات والسجل والاقتراحات واللقطات، (4) الدوال.
- قبل التنفيذ: تأكيد وجود نسخة احتياطية يومية من صفحة Backups وتصدير اختياري.
- التراجع: ترحيل عكسي مكتوب مسبقًا يحذف الجداول الجديدة فقط (يتطلب موافقتك عند الحاجة). `business_xray_ai_guard` خارج كل الترحيلات.
- بعد كل دفعة: فحص الأمان (linter + security scan).

## المرحلة 2 — الواجهة وعمليات الإجراءات
- مسار جديد `/audit/library` (رابط في AuditShell) بتبويبين: المكتبة العامة / إجراءاتي، مع بحث وفلاتر (المجال، العملية، القطاع، نوع الاختبار، الحالة).
- `/audit/library/$procedureId`: الأهداف، الخطوات، المخاطر، الأدلة، المصدر، الترخيص، الإصدار وسجل الإصدارات.
- نموذج إنشاء/تعديل/حذف للخاص مع تحقق zod (ثنائي اللغة، خطوات مرتبة).
- زر "اقتراح للمكتبة العامة" ينشئ اقتراحًا معلقًا فقط؛ صفحة مراجعة تظهر للمسؤول/المراجع، والخادم يتحقق مجددًا.
- "نسخ إلى إجراءاتي" و"إضافة إلى مهمة": يُنشئ لقطة ثابتة؛ للمهام التجريبية تُضاف إلى ذاكرة AuditContext بصيغة `Procedure` الحالية دون كسر التبويبات.
- مسار `/auth` لتسجيل الدخول، والمكتبة تحت `_authenticated` (مع تحويل غير المسجل).
- حالات تحميل/فارغ/خطأ، عربي/إنجليزي، RTL/LTR، تركيز ولوحة مفاتيح، وتسميات للحقول.
- لا ربط باقتراح الإجراءات لنطاق المهمة (المرحلة 3).

## الملفات المتوقعة
- جديد: `src/lib/procedure-library/schema.ts` (zod)، `src/lib/procedure-library/library.functions.ts` (createServerFn + requireSupabaseAuth)، `src/components/audit/library/*` (List، Filters، Detail، Form، SubmissionReview)، `src/routes/auth.tsx`، `src/routes/_authenticated/route.tsx`، `src/routes/_authenticated/audit.library.*.tsx`، اختبارات `src/test/procedure-library*.test.ts`.
- تعديل محدود: `AuditShell.tsx` (رابط)، `AuditContext.tsx` (دالة إضافة لقطة)، `__root.tsx` (مستمع حالة الجلسة)، `AGENTS.md`، `roadmap.md`، سجل يومي بالعربية.
- لا تغيير على صفحات advisory أو `business_xray_ai_guard` أو الإعدادات/النشر.

## الاختبارات ومعايير القبول
- اختبارات قاعدة بيانات بحسابين ومؤسستين: (أ) لا يقرأ ب إجراءات أ الخاصة، (ب) لا يستطيع العادي إدراج/تعديل إجراء عام أو تغيير status لاقتراح، (ج) قيمة `created_by` المرسلة تُتجاهل، (د) غير المسجل لا يقرأ شيئًا، (هـ) تعديل إجراء عام لا يغير لقطة مهمة سابقة، (و) كل تعديل ينشئ إصدارًا وسطر سجل.
- اختبارات zod للتحقق من المدخلات.
- فحص متصفح: إنشاء خاص، نسخ، اقتراح، اعتماد من حساب مسؤول، إضافة لمهمة تجريبية، عربي وهاتف.
- القبول: كل ما سبق ناجح، فحص الأمان دون مشكلات حرجة، والمهام التجريبية والتبويبات الحالية تعمل كما هي.

## المخاطر
- تفعيل تسجيل الدخول يفتح الباب لحسابات حقيقية؛ يُنصح بإيقاف التسجيل العام وإبقائه بالدعوة أثناء النموذج.
- تعقيد المؤسسات؛ يمكن البدء بمؤسسة شخصية لكل مستخدم.
- حقوق المحتوى: لا يدخل محتوى خارجي قبل مراجعة الترخيص.
- اختلاط البيانات الحقيقية بالتجريبية: تظل اللقطات للمهام التجريبية في الذاكرة.

## ترتيب التنفيذ
1. قراراتك أعلاه → 2. تسجيل الدخول و`/auth` → 3. ترحيلات المرحلة 1 + اختبارات الصلاحيات → 4. دوال الخادم → 5. الواجهة → 6. الاقتراحات والمراجعة → 7. النسخ واللقطات → 8. الفحص الشامل والتوثيق.
