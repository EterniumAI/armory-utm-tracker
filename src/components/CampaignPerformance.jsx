import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import Card from './Card';

export default function CampaignPerformance({ data, loading }) {
  if (loading) return <Card title="Campaign Performance"><Skeleton /></Card>;

  const chartData = data.campaignPerformance.slice(0, 8).map(c => ({
    name: c.campaign.length > 18 ? c.campaign.slice(0, 16) + '..' : c.campaign,
    fullName: c.campaign,
    visits: c.visits,
    conversions: c.conversions,
  }));

  return (
    <Card title="Campaign Performance">
      {chartData.length === 0 ? (
        <p className="text-surface-500 text-sm text-center py-8">No campaign data</p>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
            <XAxis
              dataKey="name"
              tick={{ fill: '#94a3b8', fontSize: 11 }}
              axisLine={{ stroke: '#334155' }}
              tickLine={false}
              angle={-25}
              textAnchor="end"
              height={60}
            />
            <YAxis
              tick={{ fill: '#94a3b8', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1e293b',
                border: '1px solid #334155',
                borderRadius: '8px',
                color: '#f1f5f9',
              }}
              labelFormatter={(_, payload) => payload[0]?.payload?.fullName || ''}
            />
            <Bar dataKey="visits" fill="#0ea5e9" radius={[4, 4, 0, 0]} name="Visits" />
            <Bar dataKey="conversions" fill="#d946ef" radius={[4, 4, 0, 0]} name="Conversions" />
          </BarChart>
        </ResponsiveContainer>
      )}
    </Card>
  );
}

function Skeleton() {
  return <div className="h-[300px] bg-surface-800/50 rounded-lg animate-pulse" />;
}
