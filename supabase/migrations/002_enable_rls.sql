-- Enable Row Level Security
ALTER TABLE traffic_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversion_events ENABLE ROW LEVEL SECURITY;

-- Allow inserts from the Worker (using anon key)
CREATE POLICY "allow_insert_traffic" ON traffic_events
  FOR INSERT WITH CHECK (true);

CREATE POLICY "allow_insert_conversions" ON conversion_events
  FOR INSERT WITH CHECK (true);

-- Only service role can read. The dashboard reads through the Worker's
-- GET /api/dashboard route, which holds the service_role key as a wrangler
-- secret. Never ship the service_role key to the browser.
CREATE POLICY "service_read_traffic" ON traffic_events
  FOR SELECT USING (auth.role() = 'service_role');

CREATE POLICY "service_read_conversions" ON conversion_events
  FOR SELECT USING (auth.role() = 'service_role');
