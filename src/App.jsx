import { useState } from 'react';
import Header from './components/Header';
import DateFilter from './components/DateFilter';
import StatsCards from './components/StatsCards';
import SourceBreakdown from './components/SourceBreakdown';
import CampaignPerformance from './components/CampaignPerformance';
import EventsTimeline from './components/EventsTimeline';
import TopReferrers from './components/TopReferrers';
import CsvExport from './components/CsvExport';
import TokenPrompt from './components/TokenPrompt';
import { useTrafficData } from './hooks/useTrafficData';
import { getDashboardToken, setDashboardToken } from './lib/api';
import { subDays } from 'date-fns';

export default function App() {
  const [dateRange, setDateRange] = useState({
    from: subDays(new Date(), 30),
    to: new Date(),
  });
  const [token, setToken] = useState(getDashboardToken);

  const { data, loading, error, unauthorized } = useTrafficData(dateRange, token);

  function saveToken(next) {
    setDashboardToken(next);
    setToken(next);
  }

  if (unauthorized) {
    return (
      <div className="min-h-screen">
        <Header />
        <main className="max-w-xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <TokenPrompt rejected={Boolean(token)} onSubmit={saveToken} />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <DateFilter dateRange={dateRange} onChange={setDateRange} />
          <CsvExport data={data} />
        </div>

        {error && (
          <div className="bg-red-900/30 border border-red-700 rounded-lg p-4 text-red-300">
            {error}
          </div>
        )}

        <StatsCards data={data} loading={loading} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <SourceBreakdown data={data} loading={loading} />
          <CampaignPerformance data={data} loading={loading} />
        </div>

        <EventsTimeline data={data} loading={loading} />
        <TopReferrers data={data} loading={loading} />
      </main>
    </div>
  );
}
