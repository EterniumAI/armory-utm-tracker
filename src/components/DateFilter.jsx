import { subDays } from 'date-fns';

const PRESETS = [
  { label: '7d', days: 7 },
  { label: '14d', days: 14 },
  { label: '30d', days: 30 },
  { label: '90d', days: 90 },
];

export default function DateFilter({ dateRange, onChange }) {
  const activeDays = Math.round(
    (dateRange.to.getTime() - dateRange.from.getTime()) / (1000 * 60 * 60 * 24)
  );

  return (
    <div className="flex items-center gap-2">
      {PRESETS.map(p => (
        <button
          key={p.days}
          onClick={() => onChange({ from: subDays(new Date(), p.days), to: new Date() })}
          className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
            activeDays === p.days
              ? 'bg-primary-600 text-white'
              : 'bg-surface-800 text-surface-300 hover:bg-surface-700'
          }`}
        >
          {p.label}
        </button>
      ))}
      <div className="flex items-center gap-2 ml-2">
        <input
          type="date"
          value={dateRange.from.toISOString().slice(0, 10)}
          onChange={e => onChange({ ...dateRange, from: new Date(e.target.value) })}
          className="bg-surface-800 border border-surface-700 rounded-md px-2 py-1.5 text-sm text-surface-200"
        />
        <span className="text-surface-500">to</span>
        <input
          type="date"
          value={dateRange.to.toISOString().slice(0, 10)}
          onChange={e => onChange({ ...dateRange, to: new Date(e.target.value) })}
          className="bg-surface-800 border border-surface-700 rounded-md px-2 py-1.5 text-sm text-surface-200"
        />
      </div>
    </div>
  );
}
