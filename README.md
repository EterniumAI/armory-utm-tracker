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

Without Supabase credentials, the dashboard runs with demo data.

### 2. Connect Supabase

Run the migrations in `supabase/migrations/` via the Supabase SQL Editor, then create `.env.local`:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_SERVICE_KEY=your-service-role-key
```

### 3. Deploy the Worker

```bash
cd worker
npm install -g wrangler
wrangler login
wrangler secret put SUPABASE_URL
wrangler secret put SUPABASE_ANON_KEY
wrangler deploy
```

### 4. Add Conversion Tracking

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
