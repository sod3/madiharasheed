# Reflections newsletter deployment

The Read and Reflect page form uses `/api/newsletter/`, an independent Vercel Node.js function. The original newsletter image and subscription form now appear at `/articles/#newsletter`. The navbar points to `/articles/#newsletter` and the email confirmation and unsubscribe links open `/newsletter/manage/`.

## Dedicated subscriber storage

Use a dedicated MongoDB Atlas Free cluster or database owned by Madiha Rasheed. The default database is `madiha_reflections`. The application creates the `subscribers` and `subscription_rate_limits` collections and their indexes on the first successful connection. No existing MongoDB connection is used automatically.

- Subscriber requests are saved as pending until the recipient confirms their address. Only `status: active` documents represent confirmed subscribers.
- A unique HMAC-derived subscriber ID prevents duplicate records even with concurrent requests. The private database contains the normalized email, consent version, consent timestamp and confirmation timestamp.
- Confirmation and unsubscribe links contain random bearer tokens. Only token hashes are stored. The email address is removed on unsubscribe, leaving a minimal suppression record with a hashed identifier, status and timestamps.
- Pending confirmation links expire after 24 hours and unconfirmed records are eligible for automatic deletion after 48 hours. A ten-minute resend limit and a five-request-per-ten-minute per-client limit complement the Vercel BotID and honeypot checks.
- Database access uses TLS, a limited database account and server-only environment variables. There is no public subscriber list or export endpoint.

## Configure MongoDB Atlas

1. Create a [MongoDB Atlas Free cluster](https://www.mongodb.com/docs/atlas/tutorial/deploy-free-tier-cluster/) in your own Atlas project, selecting the Free plan. Do not select paid Flex or Dedicated tiers.
2. Create a dedicated database user with a strong generated password and the `readWrite` role scoped to `madiha_reflections`. The application needs permission to create its indexes as well as read and write its own collections.
3. Configure Atlas network access for the Vercel application. Vercel Hobby deployments use dynamic outbound addresses. Atlas's [Vercel integration guide](https://www.mongodb.com/docs/atlas/reference/partner-integrations/vercel/) describes the network access configuration for this hosting model. Use fixed authorized IP addresses if available. Otherwise Atlas may require `0.0.0.0/0`, in which case the dedicated database user, strong password and TLS are essential.
4. Use Atlas's [Connect with Drivers](https://www.mongodb.com/docs/atlas/driver-connection/) dialog to copy the `mongodb+srv://` connection string for the dedicated user. Substitute the password using URL encoding if necessary, and keep the connection string private. Store it directly as a Vercel Secret.

## Vercel production environment variables

Open the existing [madiharasheed project environment settings](https://vercel.com/mudassir16/madiharasheed/settings/environment-variables). Create the required variables for Production.

| Name | Value | Type |
| --- | --- | --- |
| `REFLECTIONS_MONGODB_URI` | Dedicated Atlas driver connection string | Secret |
| `REFLECTIONS_DATA_SECRET` | Stable 64-character hexadecimal key generated from 32 random bytes | Secret |
| `REFLECTIONS_SMTP_PASSWORD` | Password or dedicated SMTP credential for the official mailbox | Secret |

`REFLECTIONS_DATA_SECRET` is used for subscriber and rate-limit identifiers. Retain it securely across deployments. Changing it without migrating existing records would break deduplication.

The `REFLECTIONS_DATA_SECRET` and `REFLECTIONS_MONGODB_URI` variables are configured as Production Secrets on the existing madiharasheed Vercel project. Preserve the data secret. Atlas is configured for Vercel's dynamic outbound IPv4 addresses, and the application database user has `readWrite` privileges scoped to `madiha_reflections`. Production requests have successfully connected and created all required collections and indexes.

The following variables may be set if the defaults need changing.

| Name | Default |
| --- | --- |
| `REFLECTIONS_MONGODB_DB` | `madiha_reflections` |
| `REFLECTIONS_SMTP_HOST` | `smtp.hostinger.com` |
| `REFLECTIONS_SMTP_PORT` | `465` (implicit TLS) or `587` (STARTTLS) |
| `REFLECTIONS_SMTP_USER` | `team@madiharasheed.com` |
| `REFLECTIONS_SMTP_FROM` | `team@madiharasheed.com` (must be authorized by the SMTP provider) |
| `REFLECTIONS_SITE_ORIGIN` | `https://www.madiharasheed.com` |
| `REFLECTIONS_ALLOWED_ORIGINS` | `https://www.madiharasheed.com,https://madiharasheed.com,https://madiharasheed-six.vercel.app` |

If a working official `SPEAKING_SMTP_PASSWORD` and its SMTP settings already exist, the newsletter can use those credentials when `REFLECTIONS_SMTP_PASSWORD` is absent. The Speaking Invitation code is independent and does not need changes. The recipient for the new-subscriber notification is `miss.madiharasheed@gmail.com`. The authorized SMTP sender remains the existing official mailbox. [Hostinger SMTP settings](https://www.hostinger.com/support/1575756-how-to-get-email-account-configuration-details-for-hostinger-email/)

Keep Vercel OIDC enabled. The homepage uses the previously installed free [Vercel BotID Basic](https://vercel.com/docs/botid/get-started) SDK to protect subscription requests. Confirmation and unsubscribe actions require high-entropy private tokens and a deliberate button click.

## Activate and verify

1. Save the required production secrets and redeploy the site. Vercel applies environment changes to new deployments.
2. Visit `/api/newsletter/` on the official website. `{"ready":true}` indicates that database connectivity, indexes and SMTP authentication succeeded. The newsletter form remains disabled if these checks do not pass.
3. Submit an email address you own, check the consent box, and open the transactional confirmation email. Only after clicking Confirm subscription, saving the active subscriber and receiving SMTP acceptance for the owner notification does the site display `Thank you for subscribing to Reflections!`.
4. Confirm that the owner notification arrives at `miss.madiharasheed@gmail.com`. SMTP acceptance by the provider and actual inbox receipt are separate checks.
5. Open the private unsubscribe link in the confirmation email, then confirm unsubscribe. Verify that the database record is unsubscribed and its stored email has been removed.

The system sends transactional confirmation and owner-notification emails only. No weekly mailer or automated newsletter campaign is included. Before any approved mailing setup, use only confirmed active subscribers and include a working unsubscribe mechanism in each newsletter. If an owner notification fails, the subscriber remains confirmed and the notification state is pending; the confirmation link can be retried without adding another subscriber record.

The Vercel runtime logs distinguish database readiness failures from SMTP failures without recording credentials or subscriber data. An SMTP `EAUTH` / `535` result means the mail server rejected authentication. Verify the actual mailbox password in Hostinger webmail, update the shared `SPEAKING_SMTP_PASSWORD` Production Secret, and redeploy. A second newsletter-specific password is unnecessary when both forms use the same mailbox.

## Dummy-data verification

The subscription flow was exercised against a real isolated local MongoDB instance and a local TLS SMTP server using example email addresses. The tests confirmed pending-to-active subscription, confirmation and notification message acceptance, duplicate and concurrent request handling, consent and email validation, cross-origin and honeypot rejection, rate limiting, SMTP failure and retry, and removal of the stored email on unsubscribe. Browser tests exercised the actual form and management page, including mobile layouts down to 320px and cross-page navigation. BotID was stubbed in the local integration test because production verification requires Vercel's request context. The runtime uses the real BotID SDK and requires a successful human verification result before subscribing.

Production verification also passed after the shared SMTP secret was corrected. The live readiness endpoint returned HTTP 200, a controlled subscription generated a confirmation email in the official mailbox, confirmation displayed the required success message and delivered the new-subscriber notification, and a duplicate request created no additional subscription. The test subscription was unsubscribed through its private link. Atlas retained one suppression record and removed the test email address.

The repository's `npm test` regression suite also passes, including the existing Speaking Invitation tests.

## Step 9 update
The new notification recipient and subscription support address are `miss.madiharasheed@gmail.com`. Existing SMTP sender credentials and database settings are unchanged. The email request fallback is manual and does not create an active database subscription. The earlier production verification described above predates this change; repeat the readiness, confirmation, notification and unsubscribe checks after deployment.
