# UTM Tracker Setup Guide

Zero-cost UTM attribution in three parts: a Cloudflare Worker at the edge, a Supabase database, and a React dashboard. This guide walks you through each layer from zero to a working system.

---

## Prerequisites

- A Cloudflare account (free tier works)
- A Supabase account (free tier works)
- Node.js 18+ installed locally
- A domain or subdomain routed through Cloudflare

---

## Part 1: Database Setup (Supabase)

### 1.1 Create a project

1. Sign in at [supabase.com](https://supabase.com) and create a new project.
2. Note your **Project URL** and two keys from **Settings > API**:
   - **anon (public) key** -- used by the Worker for inserts
   - **service_role key** -- used by the dashboard for reads (keep this private)

### 1.2 Run the migrations

Open the **SQL Editor** in your Supabase dashboard and run each migration file in order:

**`supabase/migrations/001_create_tables.sql`**

Creates two tables:

| Table | Purpose |
|-------|---------|
| `traffic_events` | Every visit that arrives with UTM params or an external referrer |
| `conversion_events` | Signups, downloads, purchases, CTA clicks |

Key columns on `traffic_events`:

| Column | Type | Description |
|--------|------|-------------|
| `visitor_id` | text | Persistent cookie-based ID (1-year TTL) |
| `session_id` | text | Short-lived session ID (30-min TTL) |
| `utm_source` | text | e.g., `youtube`, `instagram`, `newsletter` |
| `utm_medium` | text | e.g., `video`, `reel`, `email` |
| `utm_campaign` | text | e.g., `helix-launch`, `claude-starter-kit` |
| `utm_content` | text | Specific video ID or post slug |
| `utm_term` | text | Variant label -- `v1`, `headline-test` |
| `landing_page` | text | URL path (not full URL) |
| `referrer` | text | Full referring URL |
| `device_type` | text | `desktop`, `mobile`, or `tablet` |
| `ip_country` / `ip_city` | text | Geo data from Cloudflare headers |

**`supabase/migrations/002_enable_rls.sql`**

Locks down access:
- Workers can **insert** using the anon key (public, low-privilege).
- Only the service role can **read** -- the dashboard uses this key; your visitors never see it.

---

## Part 2: Cloudflare Worker

The Worker runs at the edge and intercepts every request to your domain. It is non-blocking: the visitor response is never delayed by the tracking write.

### 2.1 Install Wrangler

```bash
npm install -g wrangler
wrangler login
```

### 2.2 Configure the Worker

Open `worker/wrangler.toml` and uncomment the routes block, replacing the placeholder with your domain:

```toml
name = "utm-tracker"
main = "worker.js"
compatibility_date = "2024-12-01"

routes = [
  { pattern = "yourdomain.com/*", zone_name = "yourdomain.com" }
]
```

To track multiple domains, add more route objects to the array.

### 2.3 Set Worker secrets

Secrets are stored encrypted by Cloudflare and injected as `env.*` at runtime -- never hardcoded.

```bash
cd worker
wrangler secret put SUPABASE_URL
# Paste: https://your-project.supabase.co

wrangler secret put SUPABASE_ANON_KEY
# Paste: your anon (public) key
```

### 2.4 Deploy

```bash
wrangler deploy
```

You should see output like:

```
Published utm-tracker (X.Xsec)
  https://utm-tracker.your-account.workers.dev
```

### 2.5 How the Worker behaves

Once deployed, for every inbound request to your domain:

1. **Static assets are skipped** -- `.js`, `.css`, images, fonts, etc. pass straight through with zero overhead.
2. **UTM params are parsed** -- if `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, or `utm_term` appear in the URL, the Worker records them.
3. **Referrer is checked** -- even without UTM params, external referrers are captured (organic traffic attribution).
4. **Cookies are set** -- a 1-year `_utm_vid` (visitor ID) and a 30-minute `_utm_sid` (session ID) are written on the response. All cookies are `HttpOnly; Secure; SameSite=Lax`.
5. **Event is logged asynchronously** -- `ctx.waitUntil()` means the Supabase write happens after the response is already on its way to the visitor. Zero latency impact.
6. **Conversion endpoint** -- `POST /api/track` on your domain accepts conversion payloads from your site's JavaScript.

---

## Part 3: Conversion Tracking Snippet

Add this script to every page of your site (replace the hostname with your Worker domain):

```html
<script src="/tracking-snippet.js"></script>
```

### Track events from JavaScript

```javascript
// Simple event
etm.track('signup', { email: 'user@example.com' });

// Event with product and revenue
etm.track('purchase', { plan: 'pro' }, { product: 'helix', revenue: 7900 });

// Supported event types:
//   signup | download | purchase | page_view | cta_click | form_submit
```

### Track events from HTML (no JavaScript required)

Any element with `data-track` fires automatically on click:

```html
<a href="/pricing" data-track="cta_click" data-product="helix">
  Get Started
</a>

<button data-track="download" data-product="claude-kit">
  Download Blueprint
</button>
```

### Event payload reference

| Field | Type | Description |
|-------|------|-------------|
| `event_type` | string | One of the supported types above |
| `event_data` | object | Any extra metadata (email, plan, etc.) |
| `product_slug` | string | Which product was involved |
| `revenue_cents` | integer | Revenue in cents (e.g., 7900 = $79.00) |

---

## Part 4: Dashboard

The dashboard reads from Supabase using the service role key and displays attribution data.

### 4.1 Local development

```bash
npm install
cp src/env.example .env.local
```

Edit `.env.local`:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_SERVICE_KEY=your-service-role-key
```

Then run:

```bash
npm run dev
```

Without credentials the dashboard runs with demo data so you can preview the UI immediately.

### 4.2 Dashboard panels

| Panel | What it shows |
|-------|--------------|
| Stats cards | Total visits, unique visitors, conversions, revenue (last N days) |
| Source breakdown | Pie/bar chart of `utm_source` -- which platforms drive traffic |
| Campaign performance | Conversion rate + revenue per campaign slug |
| Events timeline | Daily visit and conversion volume over the selected date range |
| Top referrers | Organic referrer domains ranked by visit count |
| CSV export | Download the full filtered dataset for analysis in Sheets/Excel |

### 4.3 Filtering

Use the date range picker in the top bar to scope all panels to a window. Default is the last 30 days.

### 4.4 Deploy the dashboard

The dashboard is a standard Vite build. Deploy to Cloudflare Pages:

```bash
npm run build
# then push to GitHub and connect the repo in Cloudflare Pages
# Build command: npm run build
# Build output: dist/
```

Set the two environment variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_SERVICE_KEY`) in **Cloudflare Pages > Settings > Environment variables**. Mark `VITE_SUPABASE_SERVICE_KEY` as **Encrypted**.

---

## UTM Naming Conventions

Consistent naming makes your data usable. Follow this schema:

| Parameter | Convention | Examples |
|-----------|-----------|----------|
| `utm_source` | Lowercase platform | `youtube`, `instagram`, `newsletter`, `skool` |
| `utm_medium` | Content format | `video`, `reel`, `pinned-comment`, `email`, `bio-link` |
| `utm_campaign` | Kebab-case slug | `helix-launch`, `claude-starter-kit`, `ep4-utm-tracker` |
| `utm_content` | Specific asset ID | YouTube video ID, post slug, email subject slug |
| `utm_term` | A/B variant (optional) | `v1`, `v2`, `headline-a` |

### Example URLs

YouTube video pinned comment:
```
https://yourdomain.com/?utm_source=youtube&utm_medium=pinned-comment&utm_campaign=helix-launch&utm_content=dQw4w9WgXcQ
```

Instagram bio link:
```
https://yourdomain.com/?utm_source=instagram&utm_medium=bio-link&utm_campaign=always-on
```

Email newsletter:
```
https://yourdomain.com/?utm_source=newsletter&utm_medium=email&utm_campaign=weekly-brief&utm_content=2024-w15
```

---

## Troubleshooting

**Events are not appearing in the dashboard**

1. Confirm the Worker is deployed: run `wrangler deployments list` and verify the latest deployment shows `Success`.
2. Visit your domain with a UTM param: `https://yourdomain.com/?utm_source=test&utm_medium=debug&utm_campaign=manual-test`
3. Check the Worker logs in the Cloudflare dashboard (Workers > utm-tracker > Logs).
4. Confirm the RLS migrations ran -- if the anon key cannot insert, events silently fail. Re-run `002_enable_rls.sql`.

**Dashboard shows "connection error"**

1. Confirm `.env.local` exists and uses `VITE_` prefixes.
2. Confirm you are using the **service_role** key (not the anon key) for the dashboard.
3. The service role key bypasses RLS -- if reads are failing, the key is wrong or the URL is wrong.

**Worker is tracking but device type is always "desktop"**

The `classifyDevice` function matches common mobile user-agent strings. Some bots or browser automation tools report desktop UAs -- this is expected.

**Cookie not being set**

Cookies require `Secure` context. Confirm your domain uses HTTPS. On `localhost` dev environments, `Secure` cookies are not set -- use a deployed environment for end-to-end testing.

---

## Cost

This stack runs at effectively zero cost within free tier limits:

| Service | Free tier | Notes |
|---------|-----------|-------|
| Cloudflare Workers | 100,000 req/day | Paid plan adds 10M req/month for $5 |
| Supabase | 500 MB database, 2 GB bandwidth | Plenty for typical content creator traffic |
| Cloudflare Pages | Unlimited requests | Dashboard hosting is free |

For context: 100,000 Worker requests per day = ~3M requests per month. Most content creator sites stay well inside this.

---

## Links

- [GitHub](https://github.com/EterniumAI/armory-utm-tracker)
- [Product page](https://eternium.ai/products/utm-tracker)
- [Community](https://tyrinbarney.com/community)
