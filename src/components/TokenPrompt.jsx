import { useState } from 'react';
import Card from './Card';

export default function TokenPrompt({ rejected, onSubmit }) {
  const [value, setValue] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    const token = value.trim();
    if (token) onSubmit(token);
  }

  return (
    <Card title="Unlock dashboard">
      <form onSubmit={handleSubmit} className="space-y-4">
        <p className="text-sm text-surface-300">
          Enter the dashboard token you set with <code className="text-surface-100">wrangler secret put DASHBOARD_TOKEN</code>.
          It is stored in this browser only.
        </p>
        {rejected && (
          <p className="text-sm text-red-300">That token was rejected. Check it and try again.</p>
        )}
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="password"
            autoComplete="current-password"
            value={value}
            onChange={e => setValue(e.target.value)}
            placeholder="Dashboard token"
            className="flex-1 bg-surface-950 border border-surface-700 rounded-lg px-3 py-2 text-surface-50 focus:outline-none focus:border-primary-500"
          />
          <button
            type="submit"
            className="bg-primary-500 hover:bg-primary-400 text-white text-sm font-medium rounded-lg px-4 py-2 transition-colors"
          >
            Unlock
          </button>
        </div>
      </form>
    </Card>
  );
}
