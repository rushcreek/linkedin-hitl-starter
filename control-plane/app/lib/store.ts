import { randomUUID } from 'crypto';

export type Job = {
  id: string;
  createdAt: number;
  status: 'pending' | 'awaiting_approval' | 'approved' | 'sending' | 'completed' | 'failed';
  agentId?: string;
  recipientUrl?: string;
  messageTemplate: string;
  approvedText?: string;
  lastScreenshotB64?: string;
  lastError?: string;
};

class Store {
  jobs: Job[] = [];

  create(job: Omit<Job, 'id'|'createdAt'|'status'> & Partial<Pick<Job,'status'>>): Job {
    const j: Job = { id: randomUUID(), createdAt: Date.now(), status: 'pending', ...job } as Job;
    this.jobs.unshift(j);
    return j;
  }

  list() { return this.jobs; }
  get(id: string) { return this.jobs.find(j => j.id === id); }

  nextPendingForAgent(agentId: string): Job | undefined {
    const job = this.jobs.find(j => j.status === 'pending');
    if (job) { job.status = 'sending'; job.agentId = agentId; }
    return job;
  }

  setAwaitApproval(id: string, screenshot?: string) {
    const j = this.get(id); if (!j) return;
    j.status = 'awaiting_approval'; if (screenshot) j.lastScreenshotB64 = screenshot;
  }

  approve(id: string, approvedText?: string) {
    const j = this.get(id); if (!j) return;
    j.status = 'approved'; if (approvedText) j.approvedText = approvedText;
  }

  progress(id: string, screenshot?: string) {
    const j = this.get(id); if (!j) return;
    if (screenshot) j.lastScreenshotB64 = screenshot;
  }

  complete(id: string) { const j = this.get(id); if (!j) return; j.status = 'completed'; }
  fail(id: string, err: string) { const j = this.get(id); if (!j) return; j.status = 'failed'; j.lastError = err; }
}

export const store = new Store();