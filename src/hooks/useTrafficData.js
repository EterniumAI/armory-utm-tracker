import { useState, useEffect, useMemo } from 'react';
import { supabase } from '../lib/supabase';
import { getDemoData } from '../lib/demo-data';

export function useTrafficData(dateRange) {
  const [rawData, setRawData] = useState({ traffic: [], conversions: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function fetchData() {
      setLoading(true);
      setError(null);

      // If no Supabase configured, use demo data
      if (!supabase) {
        const demo = getDemoData(dateRange);
        if (!cancelled) {
          setRawData(demo);
          setLoading(false);
        }
        return;
      }

      try {
        const from = dateRange.from.toISOString();
        const to = dateRange.to.toISOString();

        const [trafficRes, conversionRes] = await Promise.all([
          supabase
            .from('traffic_events')
            .select('*')
            .gte('created_at', from)
            .lte('created_at', to)
            .order('created_at', { ascending: false })
            .limit(5000),
          supabase
            .from('conversion_events')
            .select('*')
            .gte('created_at', from)
            .lte('created_at', to)
            .order('created_at', { ascending: false })
            .limit(5000),
        ]);

        if (trafficRes.error) throw trafficRes.error;
        if (conversionRes.error) throw conversionRes.error;

        if (!cancelled) {
          setRawData({
            traffic: trafficRes.data,
            conversions: conversionRes.data,
          });
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchData();
    return () => { cancelled = true; };
  }, [dateRange.from.getTime(), dateRange.to.getTime()]);

  const data = useMemo(() => {
    const { traffic, conversions } = rawData;

    const uniqueVisitors = new Set(traffic.map(e => e.visitor_id)).size;
    const uniqueConverters = new Set(conversions.map(e => e.visitor_id)).size;
    const totalRevenue = conversions.reduce((sum, c) => sum + (c.revenue_cents || 0), 0);

    // Source breakdown
    const sourceMap = {};
    for (const e of traffic) {
      const src = e.utm_source || 'direct';
      if (!sourceMap[src]) sourceMap[src] = { source: src, visits: 0, visitors: new Set() };
      sourceMap[src].visits++;
      sourceMap[src].visitors.add(e.visitor_id);
    }
    const sourceBreakdown = Object.values(sourceMap)
      .map(s => ({ source: s.source, visits: s.visits, unique: s.visitors.size }))
      .sort((a, b) => b.visits - a.visits);

    // Campaign performance
    const campaignMap = {};
    for (const e of traffic) {
      const camp = e.utm_campaign;
      if (!camp) continue;
      if (!campaignMap[camp]) campaignMap[camp] = { campaign: camp, visits: 0, visitors: new Set() };
      campaignMap[camp].visits++;
      campaignMap[camp].visitors.add(e.visitor_id);
    }
    // Attach conversion counts
    const visitorCampaign = {};
    for (const e of traffic) {
      if (e.utm_campaign) visitorCampaign[e.visitor_id] = e.utm_campaign;
    }
    for (const c of conversions) {
      const camp = visitorCampaign[c.visitor_id];
      if (camp && campaignMap[camp]) {
        if (!campaignMap[camp].conversions) campaignMap[camp].conversions = 0;
        campaignMap[camp].conversions++;
      }
    }
    const campaignPerformance = Object.values(campaignMap)
      .map(c => ({
        campaign: c.campaign,
        visits: c.visits,
        unique: c.visitors.size,
        conversions: c.conversions || 0,
      }))
      .sort((a, b) => b.visits - a.visits);

    // Timeline (group by day)
    const timelineMap = {};
    for (const e of traffic) {
      const day = e.created_at.slice(0, 10);
      if (!timelineMap[day]) timelineMap[day] = { date: day, visits: 0, visitors: new Set() };
      timelineMap[day].visits++;
      timelineMap[day].visitors.add(e.visitor_id);
    }
    const timeline = Object.values(timelineMap)
      .map(t => ({ date: t.date, visits: t.visits, unique: t.visitors.size }))
      .sort((a, b) => a.date.localeCompare(b.date));

    // Top referrers
    const refMap = {};
    for (const e of traffic) {
      const ref = e.referrer;
      if (!ref) continue;
      if (!refMap[ref]) refMap[ref] = 0;
      refMap[ref]++;
    }
    const topReferrers = Object.entries(refMap)
      .map(([referrer, count]) => ({ referrer, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    // Device breakdown
    const deviceMap = {};
    for (const e of traffic) {
      const d = e.device_type || 'unknown';
      if (!deviceMap[d]) deviceMap[d] = 0;
      deviceMap[d]++;
    }
    const devices = Object.entries(deviceMap)
      .map(([device, count]) => ({ device, count }))
      .sort((a, b) => b.count - a.count);

    return {
      traffic,
      conversions,
      totalVisits: traffic.length,
      uniqueVisitors,
      totalConversions: conversions.length,
      uniqueConverters,
      conversionRate: uniqueVisitors > 0
        ? ((uniqueConverters / uniqueVisitors) * 100).toFixed(1)
        : '0.0',
      totalRevenue,
      sourceBreakdown,
      campaignPerformance,
      timeline,
      topReferrers,
      devices,
    };
  }, [rawData]);

  return { data, loading, error };
}
