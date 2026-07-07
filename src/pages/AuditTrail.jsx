import { History } from 'lucide-react';
import PageShell from '../components/PageShell.jsx';

const EVENTS = [
  { time: '09:14', actor: 'Aditi Rao', action: 'Approved permit PMT-1042' },
  { time: '10:02', actor: 'Anjali Sharma', action: 'Flagged safety violation in Unit 3' },
  { time: '11:47', actor: 'Rohan Mehta', action: 'Created permit PMT-1046' },
  { time: '14:30', actor: 'System', action: 'Auto-expired permit PMT-0998' },
];

export default function AuditTrail() {
  return (
    <PageShell title="Audit Trail" description="Chronological log of system and user activity." icon={History}>
      <ol className="relative space-y-6 border-l border-slate-200 pl-6 dark:border-slate-800">
        {EVENTS.map((e, i) => (
          <li key={i} className="relative">
            <span className="absolute -left-[29px] top-1 h-2.5 w-2.5 rounded-full bg-brand-500" />
            <p className="text-sm font-medium">{e.action}</p>
            <p className="text-xs text-slate-400">
              {e.time} · {e.actor}
            </p>
          </li>
        ))}
      </ol>
    </PageShell>
  );
}
