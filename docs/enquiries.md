# Campaign enquiries

## Enable submission

1. Apply both SQL files in `supabase/migrations` in numeric order to the target Supabase project. The table uses row-level security. Only the server uses the save function.
2. Set the following server variables in the deployment environment or the ignored `.env.local` file. Keep all service credentials out of client components and public variables.
3. Restart the server. Verify with a test inbox and a private test chat before enabling production recipients. Both receive enquiry details, including the visitor's contact information.

```dotenv
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
ENQUIRY_ORIGIN=https://promo.bespokeprogramming.net
ENQUIRY_IP_HEADER=
TELEGRAM_BOT_TOKEN=
TELEGRAM_CHAT_ID=
RESEND_API_KEY=
RESEND_FROM_EMAIL=
ENQUIRY_NOTIFICATION_EMAIL=
RESEND_WEBHOOK_SECRET=
```

Configure Resend to POST signed email.delivered, email.bounced, email.failed, email.complained and email.suppressed events to `/api/webhooks/resend`. Set the endpoint signing secret in `RESEND_WEBHOOK_SECRET`. Without it, email statuses stop at provider acceptance. Telegram reports API acceptance only.

Use a verified Resend sender and one recipient address. Leave `ENQUIRY_ORIGIN` unset when testing locally on the request origin. On a reverse proxy, set it to the exact public origin without a trailing slash. Only configure `ENQUIRY_IP_HEADER` if the trusted ingress overwrites it with a single client IP and the application cannot be reached directly.

## Behaviour

- The API validates the full campaign path, rejects a filled honeypot and limits the JSON body to 32 KiB. Supabase accepts up to three saves per email per hour and eight per trusted source per ten minutes. Requests without a trusted source share a limit of 60 saves per ten minutes. Limits apply to new records. Use ingress request limits for abusive traffic.
- A retry with the same UUID, answers and campaign returns success without repeating notifications. Changed answers with a previously saved UUID return HTTP 409. A new conversation generates a new UUID.
- Missing database settings or an unconfirmed save returns HTTP 503. The visitor can retry without re-entering the form. Only a confirmed save advances past contact.
- Telegram, owner email and client confirmation run independently through Next.js `after`. The three fields are `telegram_status`, `email_status` and `confirmation_status`. Each status starts as `pending`. The provider can accept the request (`accepted`), the request can fail (`failed`), or credentials may be missing (`unconfigured`). Acceptance does not verify inbox delivery. A stopped worker or failed status write can leave a pending record. Check the provider before manually retrying. There is no automatic retry worker.

## Add a campaign

Create a serializable `Campaign` in `config/campaigns`, register it in `index.ts`, and pass it to `Conversation_Engine` with the campaign headline and supporting content. Edit the hero, metadata, owner subject, confirmation copy, branding and Reply-To in the campaign file. The first node opens the thread. Use unique node IDs and unique choice labels per question. Each path must be acyclic and end with one contact step followed by confirmation. Message nodes advance automatically.

A node can specify ordered branches such as `branches: [{ when: "problem", equals: "Something else.", next: "other_details" }]`. The first matching choice wins. Otherwise the engine uses `next`. Server validation uses the same resolver.

## Smoke checks

- At desktop and mobile widths, start with the keyboard, double-click one answer, and verify a single visitor bubble. Complete the flow with and without a website. Restart and check focus returns to the CTA.
- Test a failed save and retry. Verify no confirmation or notification before persistence. Check the campaign, UTM values and statuses on the saved row.
- Replay the successful request. Check that only one row and one notification per channel exist. Verify an unlisted choice or missing answer receives HTTP 400.
