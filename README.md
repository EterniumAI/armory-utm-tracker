# UTM Tracker

Zero-cost UTM tracking system. Cloudflare Workers capture UTM parameters, Supabase stores them, and a React dashboard visualizes attribution. No third-party analytics needed.

**Series:** The AI Builder's Playbook | Episode 4

## Architecture

```
Visitor clicks UTM link
  -> Cloudflare Worker intercepts request
  -> Reads UTM params + sets visitor cookie
  -> Logs event to Supabase (async, non-blocking)
  -> Passes request through to your site
  -> Client-side JS tracks conversions
  -> Dashboard shows what's working
```

## Stack

- **Cloudflare Workers** -- edge-level UTM capture + conversion endpoint
- **Supabase** -- PostgreSQL storage with RLS
- **React + Vite + Tailwind** -- attribution dashboard

## Quick Start

### 1. Dashboard (local dev)

```bash
npm install
npm run dev
```

Without `VITE_TRACKER_API_URL` set, the dashboard runs with demo data.

### 2. Connect Supabase

Run the migrations in `supabase/migrations/` via the Supabase SQL Editor.

### 3. Deploy the Worker

```bash
cd worker
npm install -g wrangler
wrangler login
wrangler secret put SUPABASE_URL
wrangler secret put SUPABASE_ANON_KEY
wrangler secret put SUPABASE_SERVICE_KEY
wrangler secret put DASHBOARD_TOKEN
wrangler deploy
```

The Worker handles inserts with the anon key and serves dashboard reads from `GET /api/dashboard` with the service_role key. Both keys stay server-side as wrangler secrets. `DASHBOARD_TOKEN` is any long random string (for example `openssl rand -hex 32`); you type it into the dashboard once and it is kept in that browser only. Optionally set `DASHBOARD_ORIGIN` to your dashboard's URL to pin CORS.

### 4. Point the dashboard at the Worker

Create `.env.local` with only the Worker's public URL:

```
VITE_TRACKER_API_URL=https://utm-tracker.your-subdomain.workers.dev
```

**Never put the Supabase service_role key in a `VITE_*` variable.** Vite inlines every `VITE_*` value into the public JavaScript bundle, and the service_role key bypasses Row Level Security on your whole project. Marking it "Encrypted" in Cloudflare Pages does not help: that only protects the value in the Cloudflare dashboard, not in the built files.

### 5. Add Conversion Tracking

Include the snippet on your site:

```html
<script src="/tracking-snippet.js"></script>
```

Then track events:

```javascript
etm.track('signup', { email: 'user@example.com' });
etm.track('purchase', { plan: 'pro' }, { product: 'helix', revenue: 7900 });
```

Or use HTML attributes:

```html
<a href="/pricing" data-track="cta_click" data-product="helix">Get Started</a>
```

## UTM Naming Convention

| Parameter | Convention | Examples |
|-----------|-----------|----------|
| `utm_source` | Lowercase platform | `youtube`, `instagram`, `newsletter` |
| `utm_medium` | Content format | `video`, `reel`, `pinned-comment`, `email` |
| `utm_campaign` | Campaign slug (kebab-case) | `claude-starter-kit`, `helix-launch` |
| `utm_content` | Specific piece ID | Video ID, post slug |
| `utm_term` | Variant/keyword (optional) | `v1`, `headline-test` |

## Links

- [GitHub](https://github.com/EterniumAI/armory-utm-tracker)
- [Product Page](https://eternium.ai/products/utm-tracker)
- [Community](https://tyrinbarney.com/community)

## License

MIT
