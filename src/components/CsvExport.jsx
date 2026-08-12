export default function CsvExport({ data }) {
  function handleExport() {
    if (!data || data.traffic.length === 0) return;

    const headers = [
      'created_at', 'visitor_id', 'utm_source', 'utm_medium', 'utm_campaign',
      'utm_content', 'utm_term', 'landing_page', 'referrer', 'device_type',
      'ip_country', 'ip_city',
    ];

    const rows = data.traffic.map(e =>
      headers.map(h => {
        const val = e[h] ?? '';
        const str = String(val);
        return str.includes(',') || str.includes('"') || str.includes('\n')
          ? `"${str.replace(/"/g, '""')}"`
          : str;
      }).join(',')
    );

    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `utm-events-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <button
      onClick={handleExport}
      disabled={!data || data.traffic.length === 0}
      className="px-4 py-2 text-sm bg-surface-800 hover:bg-surface-700 text-surface-200 rounded-lg border border-surface-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
    >
      Export CSV
    </button>
  );
}
