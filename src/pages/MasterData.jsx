import { Database } from 'lucide-react';
import PageShell from '../components/PageShell.jsx';

const CATEGORIES = [
  { name: 'Permit Types', count: 8 },
  { name: 'Site Locations', count: 15 },
  { name: 'Departments', count: 9 },
  { name: 'Equipment Registry', count: 132 },
];

export default function MasterData() {
  return (
    <PageShell title="Master Data" description="Foundational reference data used across the system." icon={Database}>
      <div className="grid gap-4 sm:grid-cols-2">
        {CATEGORIES.map((c) => (
          <div
            key={c.name}
            className="flex items-center justify-between rounded-lg border border-slate-200 px-4 py-3 dark:border-slate-800"
          >
            <span className="text-sm font-medium">{c.name}</span>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-500 dark:bg-slate-800">
              {c.count} records
            </span>
          </div>
        ))}
      </div>
    </PageShell>
  );
}
