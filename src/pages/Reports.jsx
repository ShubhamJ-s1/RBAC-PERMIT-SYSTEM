import { BarChart3 } from 'lucide-react';
import PageShell from '../components/PageShell.jsx';

const ROWS = [
  { month: 'April', issued: 34, closed: 30 },
  { month: 'May', issued: 41, closed: 38 },
  { month: 'June', issued: 29, closed: 29 },
];

export default function Reports() {
  return (
    <PageShell title="Reports" description="Monthly permit issuance and closure summary." icon={BarChart3}>
      <div className="space-y-3">
        {ROWS.map((r) => (
          <div key={r.month} className="flex items-center gap-4">
            <span className="w-16 text-sm text-slate-500">{r.month}</span>
            <div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-brand-500"
                style={{ width: `${(r.closed / r.issued) * 100}%` }}
              />
            </div>
            <span className="w-24 text-right text-sm text-slate-500">
              {r.closed}/{r.issued} closed
            </span>
          </div>
        ))}
      </div>
    </PageShell>
  );
}
