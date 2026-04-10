-- Traffic events: every meaningful visit with UTM data
CREATE TABLE IF NOT EXISTS traffic_events (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  visitor_id TEXT NOT NULL,
  session_id TEXT,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  utm_content TEXT,
  utm_term TEXT,
  landing_page TEXT,
  referrer TEXT,
  user_agent TEXT,
  ip_country TEXT,
  ip_city TEXT,
  device_type TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for fast queries
CREATE INDEX IF NOT EXISTS idx_traffic_source ON traffic_events(utm_source);
CREATE INDEX IF NOT EXISTS idx_traffic_campaign ON traffic_events(utm_campaign);
CREATE INDEX IF NOT EXISTS idx_traffic_visitor ON traffic_events(visitor_id);
CREATE INDEX IF NOT EXISTS idx_traffic_created ON traffic_events(created_at);

-- Conversion events: signups, downloads, purchases
CREATE TABLE IF NOT EXISTS conversion_events (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  visitor_id TEXT NOT NULL,
  traffic_event_id UUID REFERENCES traffic_events(id),
  event_type TEXT NOT NULL CHECK (event_type IN (
    'signup', 'download', 'purchase', 'page_view', 'cta_click', 'form_submit'
  )),
  event_data JSONB DEFAULT '{}',
  campaign_id UUID,
  product_slug TEXT,
  revenue_cents INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_conversion_visitor ON conversion_events(visitor_id);
CREATE INDEX IF NOT EXISTS idx_conversion_type ON conversion_events(event_type);
CREATE INDEX IF NOT EXISTS idx_conversion_created ON conversion_events(created_at);
