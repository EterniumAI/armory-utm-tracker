const CARDS = [
  { key: 'totalVisits', label: 'Total Visits', format: v => v.toLocaleString() },
  { key: 'uniqueVisitors', label: 'Unique Visitors', format: v => v.toLocaleString() },
  { key: 'totalConversions', label: 'Conversions', format: v => v.toLocaleString() },
  { key: 'conversionRate', label: 'Conversion Rate', format: v => `${v}%` },
  { key: 'totalRevenue', label: 'Revenue', format: v => `$${(v / 100).toFixed(2)}` },
];

export default function StatsCards({ data, loading }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
      {CARDS.map(card => (
        <div
          key={card.key}
          className="bg-surface-900 border border-surface-800 rounded-xl p-4"
        >
          <p className="text-xs text-surface-400 uppercase tracking-wider mb-1">
            {card.label}
          </p>
          {loading ? (
            <div className="h-8 w-20 bg-surface-800 rounded animate-pulse" />
          ) : (
            <p className="text-2xl font-semibold text-surface-50">
              {card.format(data[card.key])}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
