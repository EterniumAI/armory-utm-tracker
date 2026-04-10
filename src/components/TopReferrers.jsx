import Card from './Card';

export default function TopReferrers({ data, loading }) {
  if (loading) {
    return (
      <Card title="Top Referrers">
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-6 bg-surface-800/50 rounded animate-pulse" />
          ))}
        </div>
      </Card>
    );
  }

  return (
    <Card title="Top Referrers">
      {data.topReferrers.length === 0 ? (
        <p className="text-surface-500 text-sm text-center py-8">No referrer data</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-surface-400 border-b border-surface-800">
                <th className="pb-2 font-medium">Referrer</th>
                <th className="pb-2 font-medium text-right">Visits</th>
                <th className="pb-2 font-medium text-right">Share</th>
              </tr>
            </thead>
            <tbody>
              {data.topReferrers.map((r, i) => {
                const pct = data.totalVisits > 0
                  ? ((r.count / data.totalVisits) * 100).toFixed(1)
                  : '0.0';
                return (
                  <tr key={i} className="border-b border-surface-800/50 hover:bg-surface-800/30">
                    <td className="py-2 text-surface-200 truncate max-w-md">
                      {r.referrer}
                    </td>
                    <td className="py-2 text-right text-surface-300 tabular-nums">
                      {r.count.toLocaleString()}
                    </td>
                    <td className="py-2 text-right text-surface-400 tabular-nums">
                      {pct}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
