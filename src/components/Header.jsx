export default function Header() {
  return (
    <header className="border-b border-surface-800 bg-surface-950/80 backdrop-blur-sm sticky top-0 z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary-500 flex items-center justify-center text-white font-bold text-sm">
            U
          </div>
          <div>
            <h1 className="text-lg font-semibold text-surface-50">UTM Tracker</h1>
            <p className="text-xs text-surface-400">Attribution Dashboard</p>
          </div>
        </div>
        <a
          href="https://tyrinbarney.com/community"
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-primary-400 hover:text-primary-300 transition-colors"
        >
          The Digital Armory
        </a>
      </div>
    </header>
  );
}
