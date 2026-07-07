import { Mail } from 'lucide-react';
import PageShell from '../components/PageShell.jsx';

export default function MailSettings() {
  return (
    <PageShell title="Mail Settings" description="Configure SMTP and notification email templates." icon={Mail}>
      <div className="grid max-w-lg gap-4">
        <div>
          <label className="mb-1 block text-sm font-medium">SMTP Host</label>
          <input
            defaultValue="smtp.permitflow.com"
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Port</label>
            <input
              defaultValue="587"
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Encryption</label>
            <select className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900">
              <option>TLS</option>
              <option>SSL</option>
              <option>None</option>
            </select>
          </div>
        </div>
        <button className="w-fit rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">
          Save Settings
        </button>
      </div>
    </PageShell>
  );
}
