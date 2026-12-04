/**
 * UTM Tracker -- Cloudflare Worker
 * Captures UTM parameters from incoming requests and logs to Supabase.
 * Tracks conversions via POST /api/track endpoint.
 * Serves dashboard reads via GET /api/dashboard (bearer DASHBOARD_TOKEN).
 *
 * The Supabase service_role key lives only here, as a wrangler secret.
 * It must never be put in a VITE_* variable: Vite inlines those into the
 * public dashboard bundle.
 */

const COOKIE_NAME = '_utm_vid';
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // 1 year
const SESSION_COOKIE = '_utm_sid';
const SESSION_MAX_AGE = 60 * 30; // 30 min

const UTM_PARAMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];

// Skip static assets
const SKIP_PATTERNS = [
  /\.(js|css|png|jpg|jpeg|gif|svg|ico|woff2?|ttf|eot|map|webp|avif|mp4|webm)$/i,
  /^\/(api|_next|assets|static|fonts|images)\//,
  /^\/favicon/,
  /^\/robots\.txt$/,
  /^\/sitemap/,
];

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // Handle conversion tracking endpoint
    if (url.pathname === '/api/track' && request.method === 'POST') {
      return handleConversion(request, env);
    }

    // Dashboard read endpoint (server-side, holds the service_role key)
    if (url.pathname === '/api/dashboard') {
      return handleDashboard(request, env, url);
    }

    // Skip static assets
    if (SKIP_PATTERNS.some(p => p.test(url.pathname))) {
      return fetch(request);
    }

    // Parse UTM params
    const utmData = {};
    let hasUtm = false;
    for (const param of UTM_PARAMS) {
      const val = url.searchParams.get(param);
      if (val) {
        utmData[param] = val;
        hasUtm = true;
      }
    }

    // Check for meaningful referrer
    const referrer = request.headers.get('referer') || null;
    const hasReferrer = referrer && !referrer.includes(url.hostname);

    // No UTM + no external referrer = skip
    if (!hasUtm && !hasReferrer) {
      return fetch(request);
    }

    // Get or create visitor ID
    const cookies = parseCookies(request.headers.get('cookie') || '');
    let visitorId = cookies[COOKIE_NAME];
    let isNewVisitor = false;
    if (!visitorId) {
      visitorId = crypto.randomUUID();
      isNewVisitor = true;
    }

    // Get or create session ID
    let sessionId = cookies[SESSION_COOKIE];
    let isNewSession = false;
    if (!sessionId) {
      sessionId = crypto.randomUUID();
      isNewSession = true;
    }

    // Build the event
    const event = {
      visitor_id: visitorId,
      session_id: sessionId,
      utm_source: utmData.utm_source || null,
      utm_medium: utmData.utm_medium || null,
      utm_campaign: utmData.utm_campaign || null,
      utm_content: utmData.utm_content || null,
      utm_term: utmData.utm_term || null,
      landing_page: url.pathname,
      referrer: referrer,
      user_agent: request.headers.get('user-agent') || null,
      ip_country: request.cf?.country || null,
      ip_city: request.cf?.city || null,
      device_type: classifyDevice(request.headers.get('user-agent') || ''),
    };

    // Fetch origin response first
    const response = await fetch(request);
    const newResponse = new Response(response.body, response);

    // Set cookies on response
    if (isNewVisitor) {
      newResponse.headers.append('Set-Cookie',
        `${COOKIE_NAME}=${visitorId}; Path=/; Max-Age=${COOKIE_MAX_AGE}; SameSite=Lax; Secure; HttpOnly`
      );
    }
    if (isNewSession) {
      newResponse.headers.append('Set-Cookie',
        `${SESSION_COOKIE}=${sessionId}; Path=/; Max-Age=${SESSION_MAX_AGE}; SameSite=Lax; Secure; HttpOnly`
      );
    }

    // Track async -- don't block the response
    ctx.waitUntil(logToSupabase(env, event));

    return newResponse;
  },
};

async function handleConversion(request, env) {
  const body = await request.json();
  const cookies = parseCookies(request.headers.get('cookie') || '');
  const visitorId = cookies[COOKIE_NAME];

  if (!visitorId) {
    return new Response('{"error":"no visitor"}', {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    await fetch(`${env.SUPABASE_URL}/rest/v1/conversion_events`, {
      method: 'POST',
      headers: {
        'apikey': env.SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${env.SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=minimal',
      },
      body: JSON.stringify({
        visitor_id: visitorId,
        event_type: body.event_type || 'cta_click',
        event_data: body.event_data || {},
        product_slug: body.product_slug || null,
        revenue_cents: body.revenue_cents || 0,
      }),
    });
  } catch (err) {
    console.error('Conversion tracking error:', err.message);
    return new Response('{"error":"tracking failed"}', {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  return new Response('{"ok":true}', {
    headers: { 'Content-Type': 'application/json' },
  });
}

const DASHBOARD_ROW_LIMIT = 5000;

async function handleDashboard(request, env, url) {
  const cors = dashboardCorsHeaders(request, env);

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: cors });
  }
  if (request.method !== 'GET') {
    return jsonResponse({ error: 'method not allowed' }, 405, cors);
  }

  // Fail closed: no token or no service key configured means no reads.
  if (!env.DASHBOARD_TOKEN || !env.SUPABASE_SERVICE_KEY || !env.SUPABASE_URL) {
    return jsonResponse({ error: 'dashboard endpoint not configured' }, 503, cors);
  }

  const auth = request.headers.get('authorization') || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  if (!(await timingSafeEqual(token, env.DASHBOARD_TOKEN))) {
    return jsonResponse({ error: 'unauthorized' }, 401, cors);
  }

  const from = parseIsoDate(url.searchParams.get('from'));
  const to = parseIsoDate(url.searchParams.get('to'));
  if (!from || !to) {
    return jsonResponse({ error: 'from and to must be ISO dates' }, 400, cors);
  }

  try {
    const [traffic, conversions] = await Promise.all([
      readTable(env, 'traffic_events', from, to),
      readTable(env, 'conversion_events', from, to),
    ]);
    return jsonResponse({ traffic, conversions }, 200, cors);
  } catch (err) {
    console.error('Dashboard read error:', err.message);
    return jsonResponse({ error: 'read failed' }, 502, cors);
  }
}

async function readTable(env, table, from, to) {
  const params = new URLSearchParams();
  params.set('select', '*');
  params.append('created_at', `gte.${from}`);
  params.append('created_at', `lte.${to}`);
  params.set('order', 'created_at.desc');
  params.set('limit', String(DASHBOARD_ROW_LIMIT));

  const res = await fetch(`${env.SUPABASE_URL}/rest/v1/${table}?${params}`, {
    headers: {
      'apikey': env.SUPABASE_SERVICE_KEY,
      'Authorization': `Bearer ${env.SUPABASE_SERVICE_KEY}`,
    },
  });
  if (!res.ok) {
    throw new Error(`${table} read returned ${res.status}`);
  }
  return res.json();
}

function dashboardCorsHeaders(request, env) {
  // DASHBOARD_ORIGIN pins CORS to your dashboard's origin. Unset allows any
  // origin, which is safe here because access is gated by the bearer token
  // (no cookies are involved).
  const allowed = env.DASHBOARD_ORIGIN || '*';
  return {
    'Access-Control-Allow-Origin': allowed,
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Authorization',
    'Access-Control-Max-Age': '86400',
    'Cache-Control': 'no-store',
    'Vary': 'Origin',
  };
}

function parseIsoDate(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

async function timingSafeEqual(a, b) {
  // Hash both sides so the comparison is fixed-length and constant-time.
  const enc = new TextEncoder();
  const [ha, hb] = await Promise.all([
    crypto.subtle.digest('SHA-256', enc.encode(a)),
    crypto.subtle.digest('SHA-256', enc.encode(b)),
  ]);
  const va = new Uint8Array(ha);
  const vb = new Uint8Array(hb);
  let diff = 0;
  for (let i = 0; i < va.length; i++) diff |= va[i] ^ vb[i];
  return diff === 0;
}

function jsonResponse(body, status, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers },
  });
}

async function logToSupabase(env, event) {
  try {
    await fetch(`${env.SUPABASE_URL}/rest/v1/traffic_events`, {
      method: 'POST',
      headers: {
        'apikey': env.SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${env.SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=minimal',
      },
      body: JSON.stringify(event),
    });
  } catch (err) {
    console.error('Tracking error:', err.message);
  }
}

function parseCookies(str) {
  const cookies = {};
  str.split(';').forEach(pair => {
    const [key, ...vals] = pair.trim().split('=');
    if (key) cookies[key] = vals.join('=');
  });
  return cookies;
}

function classifyDevice(ua) {
  if (/mobile|android|iphone|ipod/i.test(ua)) return 'mobile';
  if (/tablet|ipad/i.test(ua)) return 'tablet';
  return 'desktop';
}
