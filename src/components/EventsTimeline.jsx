import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import Card from './Card';
import { format, parseISO } from 'date-fns';

export default function EventsTimeline({ data, loading }) {
  if (loading) return <Card title="Events Timeline"><Skeleton /></Card>;

  const chartData = data.timeline.map(t => ({
    date: t.date,
    label: format(parseISO(t.date), 'MMM d'),
    visits: t.visits,
    unique: t.unique,
  }));

  return (
    <Card title="Events Timeline">
      {chartData.length === 0 ? (
        <p className="text-surface-500 text-sm text-center py-8">No data</p>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="visitGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0ea5e9" stopOpacity={0.3} />
                <stop offset="100%" stopColor="#0ea5e9" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="uniqueGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#d946ef" stopOpacity={0.3} />
                <stop offset="100%" stopColor="#d946ef" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="label"
              tick={{ fill: '#94a3b8', fontSize: 11 }}
              axisLine={{ stroke: '#334155' }}
              tickLine={false}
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
            />
            <Area
              type="monotone"
              dataKey="visits"
              stroke="#0ea5e9"
              fill="url(#visitGrad)"
              strokeWidth={2}
              name="Total Visits"
            />
            <Area
              type="monotone"
              dataKey="unique"
              stroke="#d946ef"
              fill="url(#uniqueGrad)"
              strokeWidth={2}
              name="Unique Visitors"
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </Card>
  );
}

function Skeleton() {
  return <div className="h-[300px] bg-surface-800/50 rounded-lg animate-pulse" />;
}
