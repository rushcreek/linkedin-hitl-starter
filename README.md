# LinkedIn HITL Automation Starter

Control plane (Next.js) + local agent (Node/Playwright) with human-in-the-loop approvals.

## Quickstart
### Control plane
```
cd control-plane
cp .env.example .env
npm i
npm run dev
```
### Agent
```
cd agent
cp .env.example .env
npm i
npm run dev
```
Open http://localhost:3000 and create a job.