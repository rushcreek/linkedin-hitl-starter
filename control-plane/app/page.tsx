import JobTable from './components/JobTable';

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL!;

export default function Page() {
  async function create(formData: FormData) {
    'use server';
    await fetch(`${baseUrl}/api/jobs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        recipientUrl: formData.get('recipientUrl'),
        messageTemplate: formData.get('messageTemplate')
      })
    });
  }

  return (
    <main className="p-6 space-y-6">
      <h1 className="text-2xl font-semibold">LinkedIn HITL Control Plane</h1>

      <form action={create} className="space-y-2 max-w-2xl">
        <input name="recipientUrl" placeholder="LinkedIn profile URL" className="w-full border p-2" required />
        <textarea name="messageTemplate" placeholder="Message text"
          className="w-full border p-2 h-28" required />
        <button className="px-3 py-1 border bg-black text-white">Create Job</button>
      </form>

      <JobTable baseUrl={baseUrl} />
    </main>
  );
}