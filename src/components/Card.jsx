export default function Card({ title, children }) {
  return (
    <div className="bg-surface-900 border border-surface-800 rounded-xl p-6">
      {title && (
        <h2 className="text-sm font-medium text-surface-300 uppercase tracking-wider mb-4">
          {title}
        </h2>
      )}
      {children}
    </div>
  );
}
