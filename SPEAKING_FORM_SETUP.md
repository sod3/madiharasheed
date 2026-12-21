# Speaking invitation form deployment

The `/speakerform/` page uses the Vercel Node.js function at `/api/speaking-inquiry/`. Deploy from the repository root using Node.js 22 or newer. The Vercel `madiharasheed` project uses Node.js 26. The build installs dependencies with `npm ci` and bundles the speaking form's BotID client into the static website directory.

## Vercel environment variables

Create these variables in the Madiha Rasheed website project. Hostinger provides mail service for the domain. The sender mailbox must exist and be authorised to send using SMTP. [Hostinger SMTP settings](https://www.hostinger.com/support/1575756-how-to-get-email-account-configuration-details-for-hostinger-email/)

| Variable | Value | Type |
| --- | --- | --- |
| `SPEAKING_SMTP_HOST` | `smtp.hostinger.com` | Config |
| `SPEAKING_SMTP_PORT` | `465` (implicit TLS) or `587` (STARTTLS) | Config |
| `SPEAKING_SMTP_USER` | `team@madiharasheed.com`, if this is the authenticated mailbox | Config |
| `SPEAKING_SMTP_PASSWORD` | SMTP password supplied by the mailbox owner | **Secret** |

Optional environment variables

| Variable | Purpose |
| --- | --- |
| `SPEAKING_SMTP_FROM` | An SMTP-authorised sender email address. Defaults to `team@madiharasheed.com`. |
| `SPEAKING_ALLOWED_ORIGINS` | Comma-separated HTTPS origins serving the website, such as `https://madiharasheed.com,https://www.madiharasheed.com`. These two origins are the default. Include the actual Vercel hostname if visitors also use that address. |

The recipient is fixed to `team@madiharasheed.com` on the server. The subject is `New Speaking Invitation – Madiha Rasheed`, and Reply-To uses the visitor's validated email address. [Vercel environment variables](https://vercel.com/docs/environment-variables/managing-environment-variables)

## Spam protection

Vercel BotID Basic protects the speaking-inquiry POST endpoint, alongside the honeypot and same-origin request checks. It is included on the hosting plan and uses the project's Vercel OIDC authentication. Keep OIDC enabled in the project settings. The client SDK runs only on the speaking form and verifies submissions without a visible challenge or separate CAPTCHA credentials. [Vercel BotID setup](https://vercel.com/docs/botid/get-started)

## Activate and verify

1. Add the production variables in the correct Vercel project. Save the SMTP password as a Secret variable through the dashboard.
2. Redeploy the Vercel project. Confirm that `GET /api/speaking-inquiry/` on the correct website origin returns `ready: true` after the SMTP connection and authentication check succeeds.
3. Open `/speakerform/`. Once the backend and bot protection are available, the Submit Invitation button becomes available and the temporary availability message disappears.
4. Submit a controlled test inquiry and confirm it arrives in `team@madiharasheed.com` with the correct subject, Reply-To, and all details. The page displays success after the SMTP service accepts the message. Inbox receipt verifies the final delivery.

The form stays disabled when the required configuration is missing or SMTP authentication fails. Failed submissions show an error and preserve the visitor's form entries. Local regression tests run with `npm test` using simulated SMTP and BotID services.

If the Vercel runtime log reports `EAUTH`, command `AUTH PLAIN` and response code `535`, Hostinger has rejected the SMTP login. Verify that `team@madiharasheed.com` can sign in to [Hostinger Webmail](https://mail.hostinger.com/) using the actual mailbox password. Enter that exact password as the value of `SPEAKING_SMTP_PASSWORD` in the [Vercel production environment settings](https://vercel.com/mudassir16/madiharasheed/settings/environment-variables), then redeploy and check readiness again. The configured host, port and user are already verified to match the Hostinger settings.

Production verification passed after the SMTP secret was corrected. The live endpoint returned HTTP 200 with `ready: true`, a controlled inquiry submitted through the public form displayed the success message, and the delivered Hostinger inbox message contained every submitted field, the required subject, the official recipient and the test visitor's Reply-To address.
