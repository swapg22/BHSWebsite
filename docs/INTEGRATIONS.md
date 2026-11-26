# Connecting Google Calendar and email

Both work today without any setup: the hall calendar shows bookings and events already in the website, and
every email is kept in **CMS → Admin → Email outbox** instead of being sent. These steps switch on the real
services. Values go into Vercel (Project → Settings → Environment Variables), never into the code or a chat.

## 1. Google Calendar (the BHS master calendar)

The website reads the calendar to show busy dates on the hall-hire calendar, and writes approved bookings into
it. Visitors only ever see "free / partly booked / fully booked" and times, never event names or who booked.

**What the Google Workspace administrator needs to do (about 15 minutes):**

1. Decide which calendar is the master calendar for the halls and Mandir (for example "BHS Bookings"), owned by
   a BHS Google Workspace account. Open Google Calendar → the calendar's **Settings and sharing** → copy the
   **Calendar ID** (it looks like `abc123@group.calendar.google.com`, or an email address).
2. Go to <https://console.cloud.google.com>, signed in with a BHS Workspace admin account. Create a project
   called "BHS Website".
3. **APIs & Services → Library →** enable **Google Calendar API**.
4. **IAM & Admin → Service accounts → Create service account**, name it `bhs-website`. No roles are needed.
   Open it → **Keys → Add key → JSON**. A file downloads: keep it safe; it is a password.
5. Back in Google Calendar, share the master calendar with the service account's email
   (`bhs-website@…iam.gserviceaccount.com`) with **Make changes to events**.
6. In Vercel, add:
   - `GOOGLE_CALENDAR_ID` = the Calendar ID from step 1
   - `GOOGLE_SERVICE_ACCOUNT_EMAIL` = the service account's email
   - `GOOGLE_SERVICE_ACCOUNT_KEY` = the `private_key` value from the JSON file (including the BEGIN/END lines)
7. Redeploy. On the hall-hire booking page, a date that has an event in Google Calendar now shows as booked.

**What to send the developer:** only the Calendar ID and the service account email. The key goes straight into
Vercel by whoever sets it up; please do not email or paste it into chats.

If your organisation's policy blocks service-account keys, the alternative is a public "free/busy only"
calendar share; ask the developer, as it shows less detail and needs a small code change.

## 2. Email

The website sends receipts, booking confirmations, membership reminders, password resets and the contact-form
messages to the right inbox. It needs an SMTP account on the BHS domain (`bharathindusamaj.co.uk`).

**Recommended: Google Workspace SMTP relay** (no extra cost if BHS already uses Workspace):

1. Create a mailbox or group for the sender, for example `no-reply@bharathindusamaj.co.uk`.
2. Workspace admin console → **Apps → Google Workspace → Gmail → Routing → SMTP relay service → Add**:
   allowed senders "Only addresses in my domains", **Require SMTP authentication** and **Require TLS** both on.
3. Create an app password for the sending account (Account → Security → 2-Step Verification → App passwords).
4. In Vercel, add:
   - `SMTP_HOST=smtp-relay.gmail.com`, `SMTP_PORT=587`
   - `SMTP_USER` = the sending account, `SMTP_PASS` = its app password
   - `EMAIL_FROM=no-reply@bharathindusamaj.co.uk`
   - `INBOX_GENERAL`, `INBOX_BOOKINGS`, `INBOX_DONATIONS`, `INBOX_MEMBERSHIP`, `INBOX_SAFEGUARDING`: where
     contact-form messages go for each topic

**Alternative: a transactional email service** (Brevo, Postmark or Amazon SES; Brevo's free tier is 300
emails a day). Better delivery reports, and it does not use a Workspace mailbox. Use the service's SMTP host,
port 587, and SMTP username and key in the same variables.

**Either way, the domain's DNS needs three records** so emails are not marked as spam. Your email provider
shows the exact values:

| Record | What it does |
| --- | --- |
| SPF (TXT on the domain) | Lists the servers allowed to send BHS email, e.g. `include:_spf.google.com` |
| DKIM (TXT, from the provider) | Signs each email so receivers can check it really came from BHS |
| DMARC (TXT on `_dmarc`) | Tells receivers what to do with fakes; start with `v=DMARC1; p=none; rua=mailto:secretary@bharathindusamaj.co.uk`, then move to `p=quarantine` |

The website only sends over an encrypted connection (it refuses to send if TLS is unavailable).

**Test after setup:** send a message from the contact form, make a test booking, and use "Forgotten your
password?" on the staff sign-in page. Check each email arrives (and not in spam) and that the Email outbox
stops filling up.
