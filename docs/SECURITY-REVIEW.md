# Security and vulnerability review — 26 November 2026

Scope: the website code, its dependencies, the local copy (attack-style testing) and the live site
https://bhs-website-pi.vercel.app (passive, read-only testing). Method follows the OWASP Top 10 (2021).

## Summary

| Area | Result |
| --- | --- |
| Dependencies (npm audit, production) | Was 1 critical, 7 high. **Now 0 critical, 0 high**; 6 moderate entries, all one esbuild dev-server issue inside database tooling that the live site never runs |
| Static code scan (Semgrep, over 300 rules: OWASP Top 10, secrets, XSS, SQL and command injection, JWT, Next.js, React) | 4 findings: 1 real (database certificate check, see F3), 1 duplicate of it in a script, 2 false positives (seed scripts reading fixed file names) |
| Access control (25 automated integration tests, plus manual probing of the live API) | No private data reachable when signed out; members cannot see each other; editors cannot raise their own role, create staff or read the audit log |
| Live site passive scan (OWASP ZAP 2.17, 47 URLs) | No high risk. 5 medium alerts, see below |
| Local active scan (OWASP ZAP, 25 minutes of attack rules across 861 URLs: SQL/NoSQL/command injection, XSS, path traversal, SSRF, etc.) | **No injection, XSS or traversal found.** Same CSP and CSRF notes as above, plus three low/informational items explained below |
| Security headers | HSTS (2 years, preload), CSP, X-Frame-Options DENY, nosniff, Referrer-Policy, Permissions-Policy all present |

## Findings and what was done

| # | Risk | Finding | Action |
| --- | --- | --- | --- |
| F1 | Critical | Next.js 16.3.3: remote code execution in `next/og`, draft content leak (CVE advisories) | **Fixed**: upgraded to Next.js 16.4.6 |
| F2 | High | Payload 3.90 (undici DoS), sharp (librsvg), nodemailer (credential disclosure), happy-dom (SSRF), zod (memory) | **Fixed**: Payload 3.94.2, sharp 0.35.5, happy-dom 21.0.4 override, zod 4.6.6, uuid 11.1.1 override, `npm audit fix` |
| F3 | Medium | The database connection is encrypted, but the server certificate is not verified unless `DATABASE_CA` is set | **Action for the administrator**: Supabase → Project Settings → Database → SSL Configuration → download the certificate, and add its contents to Vercel as `DATABASE_CA` |
| F4 | Medium | Bank details were readable through the public settings API (empty today) | **Fixed**: only staff can read them; the donate flow reads them on the server |
| F5 | Medium | Content security policy allowed images from any https site | **Fixed**: images limited to this site, Stripe and the CMS avatar service |
| F6 | Medium | CSP allows inline scripts and styles (`'unsafe-inline'`) | **Accepted**: needed by Next.js for cached pages; nonces would make every page uncached and slower. Mitigated by React's output escaping, no user HTML is ever rendered raw, and Semgrep found no XSS sinks |
| F7 | Low | ZAP "absence of anti-CSRF tokens" on the newsletter form | **False positive**: Next.js server actions only accept requests from the site's own origin, and every form carries a signed, time-limited token with a honeypot |
| F8 | Low | `Access-Control-Allow-Origin: *` on static fonts and images | **Accepted**: Vercel default for public static files; nothing private is served this way |
| F9 | Info | SMTP could fall back to unencrypted delivery | **Fixed**: the website now refuses to send email without TLS |
| F10 | Low | ZAP saw some HTTP 500 errors during the attack scan (garbage POST bodies to page addresses) | **Not reproducible**: they came from the development server under scan load. Re-tested on local and live: forged requests get a plain "Invalid Server Action request" / "Server action not found" with no stack traces or file paths |
| F11 | Info | Password-reset token in the URL, reflected into the reset form | **Accepted**: standard for reset links; tokens expire after 1 hour and are single use, Referrer-Policy stops them leaking to other sites, and React escapes the value |
| F12 | Info | Editors saw a "Publish changes" button that only returned an error | **Fixed**: only the administrator sees Publish; editors see Save draft and Ready for review |

## Access-control checks (automated, run on every change)

- Signed-out visitors: every private collection (members, donations, payments, pledges, bookings, staff, audit
  log, email outbox, volunteers, contact messages, newsletter list, change requests) returns "not allowed".
- Volunteer sign-up names, emails and phone numbers are hidden from the public.
- Bank details are hidden from the public.
- A member cannot read or change another member's record.
- An editor cannot make themselves an administrator, create staff accounts or read the audit log, and cannot
  publish: only the administrator can.
- The availability calendar rejects malformed and injected input and returns times only, never names.
- Exports and staff tools return "forbidden" or redirect to sign-in when signed out (checked on the live site).
- Row-level security is on for every database table and Supabase's public roles have no table access
  (`db:check`).

## Still recommended before launch

1. Set `DATABASE_CA` (F3).
2. Replace or remove the test staff and member accounts; their passwords have appeared in chat.
3. Turn on two-factor sign-in in Supabase and Vercel for every person with access.
4. Keep dependencies current: run `npm audit --omit=dev` monthly, or enable GitHub Dependabot alerts.
5. Point an uptime monitor at `/healthz` and enable Supabase daily backups.
