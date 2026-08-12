import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import Card from './Card';

const COLORS = [
  '#0ea5e9', '#d946ef', '#f59e0b', '#10b981', '#f43f5e',
  '#8b5cf6', '#06b6d4', '#ec4899', '#84cc16', '#f97316',
];

export default function SourceBreakdown({ data, loading }) {
  if (loading) return <Card title="Traffic Sources"><Skeleton /></Card>;

  const chartData = data.sourceBreakdown.slice(0, 8).map(s => ({
    name: s.source,
    value: s.visits,
  }));

  return (
    <Card title="Traffic Sources">
      {chartData.length === 0 ? (
        <p className="text-surface-500 text-sm text-center py-8">No data</p>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
              paddingAngle={2}
              dataKey="value"
            >
              {chartData.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: '#1e293b',
                border: '1px solid #334155',
                borderRadius: '8px',
                color: '#f1f5f9',
              }}
            />
            <Legend
              formatter={value => <span className="text-surface-300 text-sm">{value}</span>}
            />
          </PieChart>
        </ResponsiveContainer>
      )}
    </Card>
  );
}

function Skeleton() {
  return <div className="h-[300px] bg-surface-800/50 rounded-lg animate-pulse" />;
}
