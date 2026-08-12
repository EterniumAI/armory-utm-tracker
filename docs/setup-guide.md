# UTM Tracker

## Know exactly which content makes you money.

UTM Tracker is a zero-cost attribution system. Cloudflare Workers capture every click at the edge, Supabase stores the data, and a React dashboard shows you what's actually working. No Google Analytics. No Meta Pixel. No cookie banners. Your data, your server, your rules.

Stop guessing which YouTube video drove signups. Stop wondering if that newsletter link is worth the writing time. Every click gets logged. Every conversion ties back to a source. You finally see the whole funnel.

<!-- Video thumbnail links to YouTube walkthrough. Regenerate with: npm run video-thumb -->
[![Watch the walkthrough](../public/imageforge/assets/video-thumbnail.png)](https://youtube.com/watch?v=YOUR_VIDEO_ID)

---

## What You Get

| Piece | What It Does |
|---|---|
| **Cloudflare Worker** | Intercepts every request at the edge. Reads UTM params from the URL, sets a visitor cookie, logs the event to Supabase async (non-blocking — your site stays fast). |
| **Supabase schema** | Two tables with Row Level Security: `traffic_events` (every visit) and `conversion_events` (signups, purchases, custom goals). Ready-made migrations. |
| **React dashboard** | 6 widgets: total traffic, conversion rate, top sources, top campaigns, funnel visualization, recent events. Dark theme. CSV export. |
| **Tracking snippet** | Drop-in JavaScript for your site. Tracks conversions via `etm.track()` function or `data-track` HTML attributes. |
| **Demo mode** | Dashboard runs with fake data if Supabase isn't wired up yet. Click around, see the shape, wire it when you're ready. |

---

## Path 1: Start Immediately

**Eternium SaaS — hosted, managed, zero setup.**

1. Log in at **utm.eternium.ai** with the credentials from your purchase confirmation
2. Point your domain's DNS through our Worker (one CNAME record)
3. Start posting UTM links — data flows in within seconds
4. Open the dashboard, watch attribution light up

You're live. No Cloudflare account, no Supabase project, no terminal. We handle infrastructure, updates, and backups.

---

## Path 2: Run It Yourself

**Source code + your infrastructure. Full control. MIT licensed.**

You have the complete GitHub repository. This is a React dashboard + Cloudflare Worker + Supabase schema. Two ways to set it up:

### Option A: Hand it to an AI agent (recommended)

1. Clone the repo:
   ```
   git clone https://github.com/EterniumAI/armory-utm-tracker.git
   ```
2. Open the folder in **Claude Code**, **Cursor**, or any agentic AI tool
3. Tell it: *"Read README.md and docs/setup-guide.md, then help me set up this project."*
4. The agent walks you through: creating a Cloudflare account, deploying the Worker, creating a Supabase project, running migrations, wiring the dashboard

The agent handles the boring parts. You review, approve, and ship.

### Option B: Manual setup

**You need:** a Cloudflare account (free tier), a Supabase project (free tier), Node 18+, and about 30 minutes.

#### Step 1 — Dashboard (local first)

```bash
git clone https://github.com/EterniumAI/armory-utm-tracker.git
cd armory-utm-tracker
npm install
npm run dev
```

Open **http://localhost:5173**. The dashboard loads with demo data so you can see the shape before wiring anything up.

#### Step 2 — Create a Supabase project

1. Go to **supabase.com** and create a free project
2. Wait for it to provision (about 2 minutes)
3. Open the **SQL Editor** in the Supabase dashboard
4. Run the migrations in `supabase/migrations/` in order (copy-paste each file into the SQL editor and run it)

You now have two tables: `traffic_events` and `conversion_events`. Row Level Security is on — only authenticated requests with the service key can write.

#### Step 3 — Wire the dashboard to Supabase

Create `.env.local` in the repo root:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_SERVICE_KEY=your-service-role-key
```

Restart `npm run dev`. The dashboard now reads from your real database. (It's empty, which is the point — you haven't captured any traffic yet.)

#### Step 4 — Deploy the Cloudflare Worker

The Worker is the piece that captures UTM parameters at the edge. It sits between your visitors and your site.

```bash
cd worker
npm install -g wrangler
wrangler login
wrangler secret put SUPABASE_URL
wrangler secret put SUPABASE_ANON_KEY
wrangler deploy
```

Wrangler will give you a Worker URL. Route your domain through it via Cloudflare DNS (add a CNAME record pointing your domain to the Worker).

#### Step 5 — Add the conversion tracking snippet

On the site where you want to track conversions, include the snippet:

```html
<script src="/tracking-snippet.js"></script>
```

Then track events from anywhere in your code:

```javascript
etm.track('signup', { email: 'user@example.com' });
etm.track('purchase', { plan: 'pro' }, { product: 'helix', revenue: 7900 });
```

Or declaratively on any link or button:

```html
<a href="/pricing" data-track="cta_click" data-product="helix">Get Started</a>
```

The snippet reads the visitor cookie the Worker set, bundles it with your event data, and posts it to Supabase. Attribution ties the conversion back to the original UTM source automatically.

---

## UTM Naming Convention

Consistency is everything. A campaign called `Claude-Starter-Kit` in one post and `claude_starter_kit` in another splits your data into two fake campaigns and makes every dashboard lie.

**Use this convention. Never deviate.**

| Parameter | Convention | Examples |
|---|---|---|
| `utm_source` | Lowercase platform | `youtube`, `instagram`, `newsletter`, `twitter` |
| `utm_medium` | Content format | `video`, `reel`, `pinned-comment`, `email`, `bio-link` |
| `utm_campaign` | Campaign slug (kebab-case) | `claude-starter-kit`, `helix-launch`, `ep4-utm-tracker` |
| `utm_content` | Specific piece ID | Video ID, post slug, email variant |
| `utm_term` | Variant/keyword (optional) | `v1`, `headline-test`, `thumbnail-b` |

**Example URL:**
```
https://eternium.ai/products/helix?utm_source=youtube&utm_medium=video&utm_campaign=helix-launch&utm_content=abc123&utm_term=v1
```

The dashboard groups by these fields, so inconsistency fragments your data and breaks your reports.

---

## Using the Dashboard

The dashboard has 6 widgets:

1. **Total traffic** — every visit captured by the Worker, filtered by date range
2. **Conversion rate** — conversions / traffic, broken down by source
3. **Top sources** — which platforms drive the most qualified visitors
4. **Top campaigns** — which campaigns hit their goal
5. **Funnel visualization** — traffic → engagement → conversion, staged by your event types
6. **Recent events** — live feed of the last 100 captured events, useful for debugging

**Export as CSV** — every widget has a download button. Pipe the data into your own analysis tools.

**Date range picker** — top right. Defaults to last 7 days.

**Demo mode** — if no Supabase credentials are set, the dashboard loads with fake data. Useful for showing someone the product before wiring it up.

---

## Rebrand in 5 Minutes

Edit `theme.config.js` to change the dashboard's colors, fonts, and brand accents. The entire UI updates from CSS variables. No component edits needed.

```js
export default {
  colors: {
    primary: { 500: '#your-color' },
    accent: { 500: '#your-accent' },
  },
  fontFamily: {
    sans: ['Your Font', 'system-ui'],
  },
}
```

---

## What It Costs to Run

| Piece | Free tier | Paid if you exceed |
|---|---|---|
| **Cloudflare Workers** | 100,000 requests/day free | $5/month for 10M requests |
| **Supabase** | 500MB database, 50MB file storage free | $25/month Pro tier |
| **Domain** | Your existing one | — |

For most solo creators and small businesses, this runs at **$0/month**. You don't exceed Cloudflare's 100K daily request limit until you're getting ~3M visitors a month.

Compare that to Segment ($120+/month), Mixpanel ($25+/month with data caps), or Google Analytics (free but owns your data).

---

## Support & Resources

- **GitHub repo** — source code, issues, and documentation: [github.com/EterniumAI/armory-utm-tracker](https://github.com/EterniumAI/armory-utm-tracker)
- **Product page** — [eternium.ai/products/utm-tracker](https://eternium.ai/products/utm-tracker)
- **Community** — [tyrinbarney.com/community](https://tyrinbarney.com/community) — ask questions, share dashboards, see what others are tracking
- **CLAUDE.md** — auto-read by Claude Code and Cursor for instant project context

Built for the Eternium ecosystem. Works standalone on any Cloudflare + Supabase account.
