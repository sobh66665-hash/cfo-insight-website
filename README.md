# CFO Insight Website

Build a complete new standalone website for the financial consulting brand "CFO Insight". This is a fresh rebuild, separate from the existing Wix website. Do not connect to Wix, change Wix, purchase anything, or publish/deploy the site.

GOAL
Create a polished, credible, conversion-focused website for a CFO advisory / financial consulting practice serving entrepreneurs, SMEs, and growing businesses. The current Wix site's full page content could not be inspected, so do not claim to have copied its exact wording or page structure. Use clearly editable professional draft copy and label any assumptions.

BRAND / DESIGN
- Premium, calm, trustworthy financial-services aesthetic.
- Navy and deep blue with restrained gold accents, white/light neutral backgrounds, excellent typography and spacing.
- Modern, responsive desktop/tablet/mobile layout.
- Accessible contrast, keyboard-friendly controls, clear focus states.
- English as the primary language with a visible Arabic/English language switch; Arabic pages must use correct RTL layout. If full translation is not feasible in the first pass, build the language architecture and translate all primary navigation and key pages.
- Avoid fabricated client logos, testimonials, certifications, financial results, or regulatory claims. Use placeholders clearly marked as examples when necessary.

FULL WEBSITE PAGES
1. Home — strong value proposition, who we help, service overview, process, CTA.
2. Services — fractional CFO/advisory, financial planning & analysis, budgeting and forecasting, cash-flow management, management reporting, bookkeeping oversight, internal controls and risk advisory. Keep all claims general and editable.
3. About — professional, trust-focused introduction without invented biography or qualifications; clearly marked editable profile placeholders.
4. Industries / Who We Help — startups, SMEs, founder-led businesses, and companies entering or operating in the Gulf region.
5. Insights / Resources — resource listing and article detail templates with clearly labeled sample/demo articles, not presented as published expert advice.
6. Contact — contact form with validation and clear success/error states; use editable placeholder contact details, never invent an email address or phone number.
7. Client Brief — professional multi-step or well-organized form with these fields: companyName, industry, annualRevenueRange, primaryFinancialGoals, currentFinancialChallenges, taxJurisdiction. Mark required fields sensibly and include privacy notice placeholder.
8. Client Login / Account — design a sign-in entry point and a client-dashboard shell; do not imply real authentication or confidential storage is working until backend implementation and tests verify it.
9. Privacy Policy and Terms — draft templates clearly marked for legal review, not legal advice.

FUNCTIONALITY
- Working navigation, responsive mobile menu, page routing, accessible forms, client-side validation, clear empty/loading/error states, and functional language switch for all available translated content.
- Reusable header/footer/buttons/cards and consistent design tokens.
- Search or category filtering for Insights if appropriate.
- Use realistic but synthetic sample content only.
- Do not add payment processing, collect real sensitive financial data, send emails, or integrate external services in this first pass.
- Do not expose secrets or API keys.

SECURITY / DATA
- Treat Client Brief submissions as sensitive financial information.
- If implementing a backend/database, use the platform's supported built-in backend and authentication only if available; do not pretend the backend is configured if it is not.
- Do not allow public read access to client briefs. Plan for authenticated client ownership and server/database-enforced row-level access controls.
- Do not enable database access or create permissive policies without inspecting the security model first.
- For this first build, prefer a non-persisting preview/demo form unless the platform can implement safe authenticated storage with restrictive policies. Clearly state what is prototype-only.
- Never trust client-supplied user IDs or roles.

DELIVERY / SAFETY GATES
- Build the website in preview/development only. Do not publish or deploy.
- Do not connect a custom domain, change account settings, buy a plan, or make external contact.
- After building, report actual pages/components created, working functionality, prototype-only elements, backend/database/auth status, security limitations, and recommended next steps.
- Do not claim production readiness or security verification unless tested with evidence.
- Prioritize a complete polished website shell and navigable pages over adding risky backend functionality prematurely.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/90bbaa61-57d7-459c-9d3d-51a37fa6f68d).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```


## Email marketing requirements (draft-only)

See [Email Marketing Operating System](docs/email-marketing/EMAIL_MARKETING_OPERATING_SYSTEM.md) for enquiry acknowledgements, separate newsletter opt-in, educational campaigns, privacy safeguards, and future provider requirements. No email sending or external integration is enabled by this document.
