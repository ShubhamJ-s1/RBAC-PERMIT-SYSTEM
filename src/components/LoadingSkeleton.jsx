export function CardSkeleton() {
  return (
    <div className="rounded-xl border border-slate-200 p-5 dark:border-slate-800">
      <div className="skeleton mb-3 h-4 w-24" />
      <div className="skeleton h-8 w-16" />
    </div>
  );
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="skeleton h-10 w-full" />
      ))}
    </div>
  );
}
