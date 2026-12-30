# CFO Insight — Email Marketing Operating System

**Status:** Website requirements and draft-only workflow; no sending, CRM, or external provider integration is connected.
**Scope:** CFO advisory website lead generation and consent-based educational email. This is not an audit portal or an internal professional-audit expansion.

## 1. Audience and purpose

| Lane | Audience | Objective | Guardrail |
|---|---|---|---|
| Consultation enquiry follow-up | A person who submits a contact request and expects a reply | Acknowledge the enquiry and arrange human follow-up | Transactional response, not automatic marketing subscription |
| Client brief acknowledgement | A person who submits a client brief | Confirm receipt and explain the next human review step | Never include sensitive financial details in marketing automation |
| Educational newsletter | Visitors who explicitly opt in | Share practical finance-management education | No unsolicited subscription based on form submission |
| Lead nurture | Prospects who explicitly opt in to relevant updates | Explain services and invite a consultation | No fabricated case studies, client results, or credentials |

A contact form or client-brief submission must not silently subscribe someone to promotional email. Use a separate, optional, unchecked newsletter consent control.

## 2. Functional modules

1. **Consent capture:** explicit opt-in, purpose text/version, timestamp, source page, language, and withdrawal state.
2. **Audience separation:** enquiry, client brief, newsletter subscriber, and active client are separate records/permissions.
3. **Email composer:** campaign goal, audience, subject, preheader, body, CTA, sender identity, schedule, and evidence review.
4. **Template library:** enquiry acknowledgement, consultation scheduling invitation, newsletter welcome, monthly finance insight, service explainer, and unsubscribe confirmation.
5. **Approval queue:** exact recipient segment, content version, sender, schedule, claims, links, and consent evidence.
6. **Provider adapter (future):** secure provider integration, verified sending domain, rate limits, bounce/complaint webhooks, suppression, and delivery logs.
7. **Analytics:** opt-in growth, delivered, hard bounces, unique clicks, enquiry-to-consultation conversion, unsubscribe and complaint rates.

## 3. Privacy and security boundary

- Treat client briefs and financial information as sensitive. Never put revenue, tax jurisdiction, financial challenges, uploaded documents, or other client details into promotional emails or tracking parameters.
- Acknowledgement messages should contain minimal information and direct the recipient to a secure channel if one is later implemented.
- Do not persist or email client-brief data until an approved secure backend and access-control design are implemented and tested.
- Never use the Gmail connectivity-test sender for bulk marketing.
- Do not add third-party trackers or marketing pixels without a privacy review and appropriate disclosure/consent.
- Promotional mail must identify the sender and provide a simple unsubscribe route.

## 4. Suggested sequences

| Sequence | Trigger | Message | Stop condition |
|---|---|---|---|
| Enquiry acknowledgement | Valid contact form submitted | Neutral confirmation and expected human follow-up | Human takes over or address bounces |
| Newsletter welcome | Explicit opt-in confirmed | Welcome and preference/unsubscribe link | Unsubscribe or complaint |
| Monthly insight | Subscriber is active and consent remains valid | One educational article and one relevant CTA | Unsubscribe or complaint |
| Consultation invitation | Subscriber engages and has not opted out | Invite a no-obligation conversation, without invented urgency | Reply, booking, or opt-out |

## 5. Content guardrails

- No invented biography, qualifications, certifications, client logos, testimonials, regulatory status, or financial results.
- Distinguish general educational content from individualized financial, tax, legal, or investment advice.
- Avoid guarantees of savings, profitability, funding, tax outcomes, or business performance.
- Use clear, plain language and maintain Arabic RTL / English LTR consistency.
- Links must lead to the intended page and must not expose personal financial information.

## 6. KPIs

Track consented subscribers, confirmed opt-ins, delivery/bounce, unique clicks, consultation enquiries, enquiry-to-meeting conversion, unsubscribe and complaint rates, and content engagement by language/topic. Do not treat an open event as proof of reading or interest.

## 7. Acceptance checklist

- Newsletter opt-in is separate, optional, and unchecked by default.
- Client brief submission never automatically adds a marketing subscriber.
- Sensitive brief data is excluded from email content and analytics.
- Unsubscribe and suppression are tested.
- Content claims are evidence-backed and reviewed.
- Provider secrets are stored outside Git.
- No live send until provider, privacy, security, and consent checks pass.

**Current implementation truth:** This file specifies the future email-marketing capability. The website's existing build brief explicitly excludes email sending and external integrations; this document does not override that technical boundary or implement a live sender.
