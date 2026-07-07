import { useNavigate } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';

export default function Unauthorized() {
  const navigate = useNavigate();
  return (
    <div className="flex h-screen flex-col items-center justify-center gap-4 bg-slate-50 px-6 text-center dark:bg-slate-950">
      <div className="grid h-16 w-16 place-items-center rounded-full bg-red-50 text-red-500 dark:bg-red-500/10">
        <ShieldAlert size={32} />
      </div>
      <h1 className="text-2xl font-bold">403 — Access Denied</h1>
      <p className="max-w-sm text-slate-500">
        You don't have permission to access this page.
      </p>
      <button
        onClick={() => navigate('/dashboard')}
        className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
      >
        Back to Dashboard
      </button>
    </div>
  );
}
