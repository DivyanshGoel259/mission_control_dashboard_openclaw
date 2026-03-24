# Dashboard Overhaul: Mock to Real OpenClaw Integration

## OpenClaw Gateway API
- Base URL: http://localhost:18789
- Auth Token: f93bc8b78e4594b0d3e8581b9c261c0884e798bfca0d0ae3
- Header: Authorization: Bearer <token>

## Current State
- 22 real OpenClaw agents registered (6 VPs/Directors removed)
- Dashboard has Prisma/PostgreSQL schema, API routes, WebSocket server
- All pages show MOCK data - needs real data from OpenClaw API + Prisma DB

## 22 Active Agents
C-Suite (Opus): ceo-vanna-prime(Arjun CEO), cto-cipher-core(Vikram CTO), cmo-echo-bloom(Priya CMO), coo-atlas-forge(Karan COO)
Managers (Sonnet): em-bolt-runner(Rahul Eng Mgr), mm-coral-reach(Neha Mkt Mgr), om-delta-sync(Suresh Ops Mgr)
Eng ICs: se-helix-prime(Amit Sr Eng/Opus), fe-pixel-sage(Dev Frontend), be-flux-node(Ravi Backend), sca-sentinel-lock(Harsh SC Auditor/Opus), qa-probe-alpha(Pooja QA), devops-cloud-drift(Tarun DevOps), sec-aegis-wall(Nikhil Security/Opus), je-spark-bit(Aarav Jr Dev)
Mkt ICs: cw-quill-storm(Simran Content), cm-hive-link(Ananya Community), ms-beacon-ray(Ishaan Mkt Spec), smm-viral-pulse(Anisha SMM), seo-index-crawl(Rajat SEO)
Ops ICs: da-metric-core(Shreya Data)

## Tasks
1. Create OpenClaw bridge client (src/lib/openclaw-client.ts) - reads openclaw.json + talks to gateway API
2. Seed DB with real 22 agents, teams, model configs
3. Remove VP/Director roles from Prisma schema
4. Replace ALL mock data in every page with real API calls
5. Real model management - add/remove models, change agent models, multi-model config
6. Agent connections/integrations panel - show available integrations per agent with connect buttons
7. Real workflow creation/execution
8. Real-time WebSocket events
9. Update org-chart for flat hierarchy: C-Suite -> Managers -> ICs

## Key Paths
- OpenClaw config: C:\Users\dell\.openclaw\openclaw.json
- Agent workspaces: C:\Users\dell\.openclaw\workspace-<agent-id>\
- PostgreSQL: postgresql://vanna:vanna_secret@localhost:5433/vanna_mission_control