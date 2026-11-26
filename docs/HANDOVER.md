# Handover runbook

## Before launch: items for the trustees and treasurer

These were filled with placeholders or drafts so the site works end to end. Each needs a decision before go-live.

| Item | Where to change | Current state |
|---|---|---|
| Database region and backups | Supabase dashboard | Confirm the project is in a UK/EU region (e.g. London `eu-west-2`); daily backups need the Supabase Pro plan or an alternative — confirm and test a restore (section 16) |
| Editor and treasurer access | CMS → Staff users | Editors now maintain the whole site (incl. members and finance records); confirm the trustees and privacy notice agree |
| Visual identity sign-off | Live site | Section 17 palette, fonts and motifs are a proposed direction — trustees to react on real screens |
| Gift Aid declaration wording | `src/lib/giftaid.ts` (`GIFT_AID_DECLARATION_TEXT`) | HMRC model wording — needs treasurer and administrator approval (FR-20) |
| First HMRC export | `/staff/reports` → HMRC Gift Aid schedule | Treasurer must review the column format before any claim |
| "Why a new Mandir" text | CMS → Settings → New Mandir appeal → Why | Draft written from the spec — replace with the trustees' own words |
| Chairman's video | same tab | Placeholder shown until a YouTube link (with captions) is added |
| Sponsorship amounts | CMS → Fundraising → Sponsorship catalogue | Brick £51, day £251, pillar £5,001, classroom £25,001 are **placeholders** |
| Hall hire prices | CMS → Bookings → Service catalogue | "Price on request" (the current site publishes no hall prices) |
| Bank details | CMS → Settings → Site settings → Bank details | Empty on purpose — the treasurer adds them; shown only inside the donate flow |
| Home page statistics | CMS → Settings → Home page | 1973 / ~1,000 members / 15+ activities / 2 aartis — confirm from records |
| "How funds are held" | CMS → Settings → Trustees, policies & accounts | Draft statement — treasurer to confirm |
| Charity work impact figures | CMS → Content → Pages → Our charity work | Placeholder paragraph awaiting current figures |
| Policies (privacy, safeguarding, hire terms) | CMS → Content → Pages | Drafts for trustee review |
| Concept visuals | CMS → Settings → New Mandir appeal → Vision | A drawn line-art concept is shown; replace with commissioned visuals (always labelled artist's impression) |
| Diwali booking | CMS → Content → Events | Set as free, 300 places, to demonstrate bookings — adjust or turn off |
| Festival texts | CMS → Content → Pages → Hindu festivals | Rewritten in the temple's voice — committee to review |
| Deity images | Media items flagged "Contains deity image" | Priests and committee to approve |

## Roles (spec section 15)

One role per person. Visitors and members use the public site; staff roles are:

Two steps: the editor maintains the whole website, the administrator publishes it.

- **Administrator** (approver): publishes every change, approves or declines changes awaiting approval, manages staff accounts and roles, approval settings and the audit log; the only role that can delete members, media or pages, or empty the bin; must use two-factor sign-in. Keep a second administrator account (NFR-08).
- **Editor:** drafts everything on the website: events, photos, timings, header banners, home page, pages, news, the New Mandir appeal **including the High Court case notice**, services and prices, **sponsorship items**, bank details; ticks "Ready for review"; cannot publish. Also manages records that take effect straight away and are audited: members (view, edit, import, export), volunteers, newsletter list, contact messages, bookings, donations, pledges and payments; runs every report and export at `/staff/reports`. The privacy notice must allow editors to see member and donor details.
- **Treasurer:** donations, Gift Aid, payments, pledges, sponsorship items (as drafts), bank details (as drafts); approves bookings; finance reports; no access to the member list.

Every draft marked "Ready for review" appears in **CMS → Admin → Changes awaiting approval**, flagged *Major* when its type is listed in **Approval settings** (default: home page, appeal, services and prices, sponsorship items). Publishing marks the request approved; the administrator can also decline it with a note.

A lost authenticator: another administrator unticks "Two-factor sign-in enabled" on the user, who then sets it up again at `/staff/2fa`.

## Everyday operations

- **Approve bookings:** CMS → Bookings → filter Pending approval. For price-on-request items set *Amount* (pence) first, then status *Awaiting payment* — the booker gets a payment link.
- **Record cash/cheque gifts:** CMS → Fundraising → Donations → create, method "Cash / cheque", status Paid; or add the total to *Raised offline* on the appeal.
- **Mark a bank transfer received:** open the donation (status *Awaiting bank transfer*) and set *Paid* with the date.
- **Donor wall:** tick *Approved for display* on donations whose donors consented.
- **Home page "What's on" ticker:** CMS → Settings → Home page → *What's on ticker*. Upcoming published events appear automatically (choose how many); add notices such as "Navratri garba every evening, 11–19 October" with an optional link and show-from / show-until dates. Turn the ticker off with *Show*. The welcome line beside the deities is *Hero heading* on the same page.
- **New Mandir spaces:** CMS → Settings → New Mandir appeal → Vision → *Named spaces*. The list appears beside the site plan on the New Mandir page.
- **Header banners:** CMS → Settings → Site settings & times → *Header banners*: the "Jai Sri Ram" greeting and the festival strip (leave its text blank to show the next two festivals automatically).
- **Community picture cards:** CMS → Settings → Home page → *Community picture cards* (six cards). The Charity work, Community services and Health and wellbeing pages are under CMS → Content → Pages.
- **Hall-hire calendar:** visitors see free, partly booked and fully booked days from bookings, published events and (once connected) the Google master calendar. See `docs/INTEGRATIONS.md`.
- **Step-by-step guide for editors**, with screenshots: the "BHS website: editor's step-by-step guide" document; screenshots are regenerated with `npx playwright test -c tests/guide/playwright.guide.config.ts`.
- **Gift Aid claim:** download the HMRC schedule, submit via Charities Online, then fill *Claimed in batch* on those donations so they are not claimed twice.

## Rollback

- Content: every page, event, news post and setting keeps versions — open *Versions* and *Restore*.
- Deleted content sits in the bin (Trash view) for 30 days.
- Code: deploy the previous Git commit from the host dashboard; database migrations are additive.

## Security notes

The full security and vulnerability review (26 November 2026) is in `docs/SECURITY-REVIEW.md`; email and Google Calendar setup in `docs/INTEGRATIONS.md`.


- Card and bank details never reach our servers (Stripe Checkout and GoCardless hosted pages).
- Secrets live only in environment variables; `.env` is git-ignored.
- Forms: honeypot, signed timestamp, rate limiting; CSRF protected (Next.js server actions and Payload CSRF list).
- Headers: strict CSP, HSTS (production), `X-Frame-Options: DENY`, `nosniff`.
- Rate limiting is in memory per server; with several instances use a shared store (e.g. Upstash Redis).
- Demo checkout is disabled in production unless `ALLOW_DEMO_PAYMENTS=true` — never set that on the live site.
