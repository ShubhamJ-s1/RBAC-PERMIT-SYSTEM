import { FileText } from 'lucide-react';
import PageShell from '../components/PageShell.jsx';

const PERMITS = [
  { id: 'PMT-1042', type: 'Hot Work', requestedBy: 'Suresh Kumar', status: 'Approved' },
  { id: 'PMT-1043', type: 'Confined Space', requestedBy: 'Vikram Singh', status: 'Pending' },
  { id: 'PMT-1044', type: 'Working at Height', requestedBy: 'Karan Patel', status: 'Approved' },
  { id: 'PMT-1045', type: 'Electrical Isolation', requestedBy: 'Priya Nair', status: 'Rejected' },
];

const STATUS_STYLES = {
  Approved: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
  Pending: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300',
  Rejected: 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300',
};

export default function Permits() {
  return (
    <PageShell title="Permits" description="All work permits raised across the site." icon={FileText}>
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-slate-400 dark:border-slate-800">
            <th className="pb-2 font-medium">Permit ID</th>
            <th className="pb-2 font-medium">Type</th>
            <th className="pb-2 font-medium">Requested By</th>
            <th className="pb-2 font-medium">Status</th>
          </tr>
        </thead>
        <tbody>
          {PERMITS.map((p) => (
            <tr key={p.id} className="border-b border-slate-100 last:border-0 dark:border-slate-800/60">
              <td className="py-3 font-medium">{p.id}</td>
              <td className="py-3">{p.type}</td>
              <td className="py-3">{p.requestedBy}</td>
              <td className="py-3">
                <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_STYLES[p.status]}`}>
                  {p.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </PageShell>
  );
}
