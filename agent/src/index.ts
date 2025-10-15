import 'dotenv/config';
import axios from 'axios';
import { sendLinkedInDM } from './tasks/sendLinkedInDM';
import { awaitApproval } from './hitl';

const BASE = process.env.CONTROL_PLANE_BASE_URL!;
const AGENT_ID = process.env.AGENT_ID || 'agent-1';
const USER_DATA_DIR = process.env.USER_DATA_DIR || '.playwright-profile';

async function runOnce() {
  const { data } = await axios.get(`${BASE}/api/jobs/next`, { params: { agentId: AGENT_ID } });
  const job = data.job;
  if (!job) return false;

  const jobId = job.id as string;

  const onProgress = async (b64: string) => {
    await axios.post(`${BASE}/api/jobs/${jobId}/progress`, { screenshotB64: b64 });
  };

  const onAwaitApproval = async (b64: string) => {
    const edited = await awaitApproval(BASE, jobId, b64);
    return edited;
  };

  try {
    const text = (job.approvedText || job.messageTemplate) as string;
    await sendLinkedInDM({
      profileUrl: job.recipientUrl,
      text,
      userDataDir: USER_DATA_DIR,
      onProgress,
      onAwaitApproval,
    });
    await axios.post(`${BASE}/api/jobs/${jobId}/complete`);
  } catch (e: any) {
    await axios.post(`${BASE}/api/jobs/${jobId}/fail`, { error: e?.message || String(e) });
  }

  return true;
}

(async () => {
  console.log(`[agent:${AGENT_ID}] starting…`);
  for (;;) {
    const did = await runOnce();
    await new Promise(r => setTimeout(r, did ? 1000 : 3000));
  }
})();