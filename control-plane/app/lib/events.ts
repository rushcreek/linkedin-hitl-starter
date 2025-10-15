import type { Job } from './store';

const clients = new Set<{ id: number; res: any }>();
let counter = 0;

export function addClient(res: any) {
  const id = ++counter;
  clients.add({ id, res });
  res.on('close', () => clients.forEach(c => c.id === id && clients.delete(c)));
}

export function emit(event: string, data: any) {
  const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const c of clients) c.res.write(payload);
}

export const Events = {
  jobCreated: (job: Job) => emit('job_created', job),
  jobUpdated: (job: Job) => emit('job_updated', job),
};