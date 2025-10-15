import axios from 'axios';

export async function awaitApproval(baseUrl: string, jobId: string, screenshotB64?: string) {
  await axios.post(`${baseUrl}/api/jobs/${jobId}/await-approval`, { screenshotB64 });
  for (;;) {
    await new Promise(r => setTimeout(r, 1500));
    const { data } = await axios.get(`${baseUrl}/api/jobs`);
    const job = data.jobs.find((j: any) => j.id === jobId);
    if (!job) throw new Error('Job not found while waiting approval');
    if (job.status === 'approved') return job.approvedText as string | undefined;
    if (job.status === 'failed') throw new Error(job.lastError || 'Job failed while waiting approval');
  }
}