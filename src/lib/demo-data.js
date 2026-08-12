import { subDays, subHours } from 'date-fns';

const SOURCES = ['youtube', 'instagram', 'newsletter', 'twitter', 'tiktok', 'google', 'skool'];
const MEDIUMS = ['video', 'reel', 'email', 'post', 'bio', 'pinned-comment', 'description', 'paid'];
const CAMPAIGNS = ['claude-starter-kit', 'helix-launch', 'weekly-2026-w13', 'tech-stack-blueprint', 'utm-tracker'];
const DEVICES = ['desktop', 'mobile', 'tablet'];
const PAGES = ['/', '/products', '/community', '/starter', '/blueprint', '/pricing'];
const REFERRERS = [
  'https://youtube.com/watch?v=abc123',
  'https://instagram.com/p/xyz789',
  'https://twitter.com/eterniumai/status/123',
  'https://mail.google.com',
  'https://skool.com/the-digital-armory',
  null,
];

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateEvents(count, dateRange) {
  const events = [];
  const rangeMs = dateRange.to.getTime() - dateRange.from.getTime();

  for (let i = 0; i < count; i++) {
    const created = new Date(dateRange.from.getTime() + Math.random() * rangeMs);
    events.push({
      id: crypto.randomUUID(),
      visitor_id: `visitor-${Math.floor(Math.random() * (count * 0.6))}`,
      session_id: `session-${Math.floor(Math.random() * (count * 0.8))}`,
      utm_source: Math.random() > 0.1 ? pick(SOURCES) : null,
      utm_medium: Math.random() > 0.15 ? pick(MEDIUMS) : null,
      utm_campaign: Math.random() > 0.2 ? pick(CAMPAIGNS) : null,
      utm_content: Math.random() > 0.5 ? `content-${Math.floor(Math.random() * 20)}` : null,
      utm_term: Math.random() > 0.8 ? `term-${Math.floor(Math.random() * 5)}` : null,
      landing_page: pick(PAGES),
      referrer: pick(REFERRERS),
      user_agent: 'Mozilla/5.0 (demo)',
      ip_country: pick(['US', 'GB', 'CA', 'DE', 'AU', 'FR', 'BR']),
      ip_city: pick(['New York', 'London', 'Toronto', 'Berlin', 'Sydney', 'Paris', 'Sao Paulo']),
      device_type: pick(DEVICES),
      created_at: created.toISOString(),
    });
  }

  return events.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

function generateConversions(trafficEvents) {
  const conversions = [];
  const types = ['signup', 'download', 'purchase', 'cta_click', 'form_submit'];

  for (const event of trafficEvents) {
    if (Math.random() > 0.15) continue;
    const type = pick(types);
    conversions.push({
      id: crypto.randomUUID(),
      visitor_id: event.visitor_id,
      traffic_event_id: event.id,
      event_type: type,
      event_data: {},
      product_slug: Math.random() > 0.5 ? pick(['helix', 'centramind-starter', 'utm-tracker']) : null,
      revenue_cents: type === 'purchase' ? pick([2900, 4900, 7900, 9900]) : 0,
      created_at: new Date(new Date(event.created_at).getTime() + Math.random() * 3600000).toISOString(),
    });
  }

  return conversions;
}

export function getDemoData(dateRange) {
  const traffic = generateEvents(250, dateRange);
  const conversions = generateConversions(traffic);
  return { traffic, conversions };
}
