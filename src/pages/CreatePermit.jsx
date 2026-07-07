import { useForm } from 'react-hook-form';
import { FilePlus } from 'lucide-react';
import PageShell from '../components/PageShell.jsx';

export default function CreatePermit() {
  const { register, handleSubmit, reset } = useForm();

  const onSubmit = (data) => {
    console.log('New permit submitted:', data);
    reset();
    alert('Permit request submitted for approval.');
  };

  return (
    <PageShell title="Create Permit" description="Raise a new work permit request." icon={FilePlus}>
      <form onSubmit={handleSubmit(onSubmit)} className="grid max-w-xl gap-4">
        <div>
          <label className="mb-1 block text-sm font-medium">Permit Type</label>
          <select
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900"
            {...register('type')}
          >
            <option>Hot Work</option>
            <option>Confined Space</option>
            <option>Working at Height</option>
            <option>Electrical Isolation</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Location</label>
          <input
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900"
            placeholder="e.g. Unit 4 - Boiler House"
            {...register('location')}
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Description of Work</label>
          <textarea
            rows={4}
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900"
            {...register('description')}
          />
        </div>
        <button
          type="submit"
          className="w-fit rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
        >
          Submit for Approval
        </button>
      </form>
    </PageShell>
  );
}
