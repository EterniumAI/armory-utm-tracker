/**
 * UTM Tracker -- Client-Side Conversion Snippet
 *
 * Add this script to your site to track conversions (signups, downloads, purchases).
 * The Cloudflare Worker handles visit tracking automatically.
 *
 * Usage:
 *   <script src="/tracking-snippet.js"></script>
 *
 * JavaScript API:
 *   etm.track('signup', { email: 'user@example.com' });
 *   etm.track('download', { asset: 'playbook-ep4' }, { product: 'utm-tracker' });
 *   etm.track('purchase', { plan: 'pro' }, { product: 'helix', revenue: 7900 });
 *
 * HTML attribute tracking (zero-code):
 *   <a href="/pricing" data-track="cta_click" data-product="helix">Get Started</a>
 *   <button data-track="cta_click" data-product="utm-tracker">Download</button>
 */
(function () {
  var ENDPOINT = '/api/track';

  window.etm = {
    track: function (type, data, opts) {
      opts = opts || {};
      var payload = {
        event_type: type,
        event_data: data || {},
        product_slug: opts.product || null,
        revenue_cents: opts.revenue || 0,
      };
      if (navigator.sendBeacon) {
        navigator.sendBeacon(ENDPOINT, JSON.stringify(payload));
      } else {
        fetch(ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          keepalive: true,
        }).catch(function () {});
      }
    },
  };

  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-track]');
    if (!el) return;
    etm.track(
      el.dataset.track,
      { text: el.textContent.trim().substring(0, 100), href: el.href || null },
      { product: el.dataset.product || null }
    );
  });
})();
