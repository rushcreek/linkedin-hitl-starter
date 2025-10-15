'use client';
import { useEffect, useState } from 'react';

export type Job = {
  id: string; status: string; createdAt: number;
  recipientUrl?: string; messageTemplate: string; approvedText?: string;
  lastScreenshotB64?: string; lastError?: string;
};

export default function JobTable({ baseUrl }: { baseUrl: string }) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [selected, setSelected] = useState<Job | null>(null);
  const [edit, setEdit] = useState('');

  const refresh = async () => {
    const res = await fetch(`${baseUrl}/api/jobs`);
    const data = await res.json();
    setJobs(data.jobs);
  };

  useEffect(() => {
    refresh();
    const evt = new EventSource(`${baseUrl}/api/stream`);
    evt.onmessage = () => {};
    evt.addEventListener('job_created', refresh);
    evt.addEventListener('job_updated', refresh);
    return () => evt.close();
  }, []);

  const approve = async () => {
    if (!selected) return;
    await fetch(`${baseUrl}/api/jobs/${selected.id}/approve`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ approvedText: edit })
    });
    setSelected(null);
  };

  return (
    <div className="space-y-4">
      <table className="w-full text-sm">
        <thead><tr><th>ID</th><th>Status</th><th>Recipient</th><th>Template</th><th>Screenshot</th><th>Actions</th></tr></thead>
        <tbody>
          {jobs.map(j => (
            <tr key={j.id} className="border-t">
              <td>{j.id.slice(0,8)}</td>
              <td>{j.status}</td>
              <td>{j.recipientUrl}</td>
              <td className="max-w-xs truncate" title={j.messageTemplate}>{j.messageTemplate}</td>
              <td>{j.lastScreenshotB64 && <img src={`data:image/png;base64,${j.lastScreenshotB64}`} width={160} />}</td>
              <td>
                {j.status === 'awaiting_approval' && (
                  <button className="px-2 py-1 border rounded" onClick={() => { setSelected(j); setEdit(j.approvedText || j.messageTemplate); }}>Review</button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {selected && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
          <div className="bg-white p-4 w-[800px] rounded space-y-2">
            <div className="font-bold">Approve message for {selected.recipientUrl}</div>
            {selected.lastScreenshotB64 && <img src={`data:image/png;base64,${selected.lastScreenshotB64}`} className="max-h-80" />}
            <textarea className="w-full h-40 border p-2" value={edit} onChange={e=>setEdit(e.target.value)} />
            <div className="flex gap-2 justify-end">
              <button className="px-3 py-1 border" onClick={()=>setSelected(null)}>Cancel</button>
              <button className="px-3 py-1 border bg-black text-white" onClick={approve}>Approve</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}