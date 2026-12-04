// Dashboard reads go through the Worker's GET /api/dashboard route, which
// holds the Supabase service_role key as a wrangler secret. Never put a
// service_role key in a VITE_* variable: Vite inlines those into the public
// bundle.
//
// VITE_TRACKER_API_URL is public (just the Worker's base URL). The dashboard
// token is entered at runtime and kept in this browser's localStorage, so it
// is never part of the build.

const TOKEN_KEY = 'utm_tracker_dashboard_token';

export const trackerApiUrl = (import.meta.env.VITE_TRACKER_API_URL || '').replace(/\/+$/, '');

export function getDashboardToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setDashboardToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Storage unavailable (private mode); token lasts for this page only.
  }
}

export class UnauthorizedError extends Error {}

export async function fetchDashboardData({ from, to, token }) {
  const params = new URLSearchParams({ from, to });
  const res = await fetch(`${trackerApiUrl}/api/dashboard?${params}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (res.status === 401) {
    throw new UnauthorizedError('Dashboard token was rejected.');
  }

  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(body.error || `Dashboard request failed (${res.status})`);
  }
  return { traffic: body.traffic || [], conversions: body.conversions || [] };
}
