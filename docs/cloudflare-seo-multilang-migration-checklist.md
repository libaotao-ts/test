# Cloudflare SEO Rules Checklist for Multilingual Migration

## Purpose

This document is for migrating from legacy/hash-style entry URLs (for example `/#/home`, `/home`, `/app.html`) to multilingual path URLs (for example `/en/home`, `/ru/home`, `/en/app`) while minimizing SEO volatility.

Your current router already normalizes most app routes to a language-prefixed path in client navigation, so Cloudflare should focus on:

1. Canonical edge redirects for legacy entry paths.
2. Stable behavior for crawlers.
3. Correct deep-link fallback for SPA history routing.

---

## 1. Redirect Rules (Cloudflare Dashboard)

Path: `Rules` -> `Redirect Rules` -> `Create rule`

Use these **Static Redirect** rules (301), in this order:

### Rule 0: Canonical host (must be first)
- Name: `apex-to-www`
- If:
  - Hostname equals `soultalk.cc`
- Then:
  - Dynamic URL:
    - Expression: `concat("https://www.soultalk.cc", http.request.uri.path)`
  - Preserve query string: `On`
  - Status code: `301`

This ensures all `https://soultalk.cc/*` URLs become `https://www.soultalk.cc/*` before any language redirect logic.

### Rule 1: Root to default language home
- Name: `root-to-en-home`
- If:
  - Hostname equals `www.soultalk.cc`
  - URI Path equals `/`
- Then:
  - URL: `https://www.soultalk.cc/en/home`
  - Status code: `301`
  - Preserve query string: `On`

### Rule 2: Legacy home path to canonical
- Name: `home-to-en-home`
- If:
  - Hostname equals `www.soultalk.cc`
  - URI Path equals `/home`
- Then:
  - URL: `https://www.soultalk.cc/en/home`
  - Status code: `301`
  - Preserve query string: `On`

### Rule 3: Legacy market path to canonical
- Name: `market-to-en-market`
- If:
  - Hostname equals `www.soultalk.cc`
  - URI Path equals `/market`
- Then:
  - URL: `https://www.soultalk.cc/en/market`
  - Status code: `301`
  - Preserve query string: `On`

### Rule 4: Optional legacy store path
- Name: `store-to-en-store`
- If:
  - Hostname equals `www.soultalk.cc`
  - URI Path equals `/store`
- Then:
  - URL: `https://www.soultalk.cc/en/store`
  - Status code: `301`
  - Preserve query string: `On`

### Rule 5: Bare domain equivalents
No duplicate bare-domain language rules are needed if `apex-to-www` is enabled and ordered first.

### Optional Rule 6: Root to canonical home on both hosts
If you prefer explicit root handling after host canonicalization, keep this on `www` only:
- Name: `root-to-en-home`
- If:
  - Hostname equals `www.soultalk.cc`
  - URI Path equals `/`
- Then:
  - URL: `https://www.soultalk.cc/en/home`
  - Status code: `301`
  - Preserve query string: `On`

---

## 2. Worker Route for `/app.html`

`/app.html` is a special case and is better handled by Worker logic than static redirects.

Use the Worker in:

- `docs/cloudflare-app-html-redirect-worker.js`
- Guide: `docs/cloudflare-worker-app-redirect-guide.md`

Recommended route bindings:

- `www.soultalk.cc/app.html`
- `soultalk.cc/app.html`

Behavior summary:

- Bots: `301` -> `/en/app`
- Humans: `302` -> `/{lang}/app` by `Accept-Language`
- `?no_redirect=1`: no redirect, with noindex response header

Important for indexing:
- `/app.html` is a migration entry and should be treated as redirect-only.
- Do not include `/app.html` in sitemap files.

---

## 3. SPA History Fallback (Very Important)

Because the app now uses history routing, direct opens like `/ru/home` must not return 404 at edge/origin.

Set Cloudflare fallback so unknown non-asset routes resolve to your SPA entry (`index.html`) at origin.

If using Cloudflare Pages:

1. Add a `_redirects` file in publish output:
   - `/* /index.html 200`
2. Keep static asset paths excluded as needed.

If using custom origin + CDN rules:

1. Route requests without file extension to `index.html`.
2. Keep asset requests (`.js`, `.css`, images, fonts, etc.) untouched.

---

## 4. What Cloudflare Cannot Redirect

Fragment/hash paths like `https://www.soultalk.cc/#/home` are not sent to the server, so Cloudflare cannot see `#/home`.

To handle old shared links:

1. Keep your client-side hash migration logic in app bootstrap.
2. Update all internal links, ads, and campaigns to non-hash canonical URLs.

---

## 5. SEO Safety Checklist

Before go-live:

1. `dist/sitemap.xml` includes canonical language URLs only (no redirect-only legacy URLs).
2. `dist/robots.txt` references both sitemap files.
3. Localized pages include canonical + hreflang tags.
4. Redirect loops do not occur.
5. `https://soultalk.cc/*` always returns `301` to `https://www.soultalk.cc/*`.

After go-live (Search Console/Bing):

1. Submit `https://www.soultalk.cc/sitemap.xml`.
2. Track index coverage for 2-4 weeks.
3. Watch for:
   - Duplicate without user-selected canonical
   - Alternate page with proper canonical
   - 404 / soft 404

---

## 6. Quick Validation Commands

Use these after deploying Cloudflare rules + Worker:

```bash
# Canonical host: apex should 301 to www
curl -I https://soultalk.cc/

# Apex with path should keep path and query after 301
curl -I "https://soultalk.cc/en/home?utm_source=test"

# Root should 301 to /en/home
curl -I https://www.soultalk.cc/

# Legacy /home should 301 to /en/home
curl -I https://www.soultalk.cc/home

# Legacy /market should 301 to /en/market
curl -I https://www.soultalk.cc/market

# app.html human language redirect (expected 302 to /ru/app for this header)
curl -I -H "Accept-Language: ru-RU,ru;q=0.9" https://www.soultalk.cc/app.html

# app.html bot redirect (expected 301 to /en/app)
curl -I -A "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)" https://www.soultalk.cc/app.html

# app.html debug bypass (expected no redirect + x-robots-tag)
curl -I "https://www.soultalk.cc/app.html?no_redirect=1"
```

Expected host canonicalization response examples:
- `Location: https://www.soultalk.cc/`
- `Location: https://www.soultalk.cc/en/home?utm_source=test`

---

## 7. Recommended Default Language Strategy

Use a single default language canonical for non-prefixed legacy URLs.

Current recommendation in this repo:

- Canonical default language: `en`
- Canonical home: `/en/home`

This keeps migration deterministic and makes search engine consolidation faster.
