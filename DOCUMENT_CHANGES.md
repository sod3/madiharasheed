# Website content document — final update

- Home: removed separate newsletter section; old `/#newsletter` links redirect to Read and Reflect. Updated ECP and TCP certificate descriptions verbatim from PDF. Retained existing certificate images, testimonials, theme and course CTA.
- About: replaced decorative photographs with themed text quote; used requested role headline and journey introduction; removed repeated standalone Quran quote; reduced quote attribution to a formal small font. Four expandable journey cards remain.
- Read and Reflect: moved original newsletter image and subscription form here, retained API, consent, confirmation and unsubscribe flow, added email fallback to the requested newsletter mailbox. Updated navbar/footer and management return links.
- Courses and Begin Your Journey: existing fields, hidden registrations, prices, discounts and WhatsApp groups checked; preserved existing implementations.
- Removed Speaking Invitation footer links. Legacy speaking pages and backend retained for compatibility, including shared SMTP configuration. They are no longer linked from the five main pages.
- Colors: primary purple #4A235A; gold #C2A46D; bright gold #E4C787.

## Deployment
Use the existing Vercel project and environment variables. Run `npm ci` and `npm run build:speaking` if building locally. Vercel configuration is unchanged. `.env.local`, `.git` and `node_modules` are intentionally excluded from the ZIP to protect credentials and avoid unnecessary deployment files. Keep existing Vercel secrets configured; never commit them.

## Verification
All 8 existing automated Node tests passed. Static HTML assertions passed for all five principal pages. Newsletter JS syntax check passed. Browser preview was blocked by the environment; verify mobile layout, click interactions and real submissions/email delivery on the deployed site. No production deployment or real emails were sent.
