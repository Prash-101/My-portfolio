# Security

## Posture: anti-breach by architecture

This is a **fully static site** — no backend, no database, no accounts,
no forms, no API keys, no analytics/trackers, no cookies or storage.
There is no server-side surface to breach and no user data to leak.
What remains is supply-chain and hosting hygiene, handled below.

## What is in place

- **No secrets in the repo.** Nothing to steal: no keys, tokens or
  credentials anywhere. `.env*` is git-ignored; only `.env.example`
  (no real values) is committed. The repo was secret-scanned before
  the initial commit.
- **No `v-html` anywhere.** All content renders through Vue's escaped
  text interpolation, so data content cannot inject markup/script.
- **External links** use `rel="noopener noreferrer"` and open safely.
- **Content-Security-Policy + security headers** configured for static
  hosts: `public/_headers` (Netlify / Cloudflare Pages) and
  `vercel.json` (Vercel) — `default-src 'self'`, no objects, no framing,
  no form actions, `nosniff`, no-referrer, restrictive Permissions-Policy,
  HSTS. The only third-party origin allowed is the Fontshare font CDN.
  Bundled assets are same-origin, so Subresource Integrity is not needed.
- **Pinned dependencies.** Exact versions resolved in `package-lock.json`;
  CI installs with `npm ci`, runs `npm audit --audit-level=high`, unit
  and e2e tests on every push/PR.
- **Dependabot** opens weekly npm + GitHub Actions update PRs, each
  gated by CI before merge.
- **Least-privilege CI:** workflow token is `contents: read` only.

## Residual risks (honest list)

- **Dependency compromise** — mitigated by lockfile, audit and
  Dependabot, never eliminated. Review update PRs; don't auto-merge
  major versions blind.
- **Hosting account takeover** — the real crown jewel is the GitHub /
  hosting account. Use a strong password + 2FA/passkey there.
- **Font CDN** — Fontshare could serve a bad font file; impact is
  limited to fonts by CSP (`font-src` allowlist, no script rights).
  Self-hosting fonts removes even this.
- **Defacement via repo write access** — protect `main` with branch
  protection once pushed (require PR + passing CI).

## Reporting

Found an issue? Open a private security advisory on the GitHub repo
(Security → Advisories → New draft advisory) rather than a public
issue. Please don't test against the live site in ways that degrade it
for visitors.
