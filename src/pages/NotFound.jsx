import { useNavigate } from 'react-router-dom';

export default function NotFound() {
  const navigate = useNavigate();
  return (
    <div className="flex h-screen flex-col items-center justify-center gap-4 bg-slate-50 dark:bg-slate-950">
      <h1 className="text-4xl font-bold">404</h1>
      <p className="text-slate-500">This page does not exist.</p>
      <button
        onClick={() => navigate('/dashboard')}
        className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
      >
        Back to Dashboard
      </button>
    </div>
  );
}
