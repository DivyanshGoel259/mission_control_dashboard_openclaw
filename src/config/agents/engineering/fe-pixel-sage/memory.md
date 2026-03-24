# Dev Frontend — Memory

## Current Context

- Building the Mission Control dashboard for Vanna Protocol — the primary interface operators and stakeholders use to monitor protocol health, transactions, and governance activity.
- Currently implementing the real-time transaction flow visualization using WebSocket streams from be-flux-node's event service.
- Migrating the component library from styled-components to Tailwind CSS + CSS Modules. Migration is 70% complete.
- Running a Lighthouse CI pipeline that blocks merges if Core Web Vitals regress. LCP is currently at 1.2s (target: sub-1s).
- Collaborating with the design team on the dark mode token system. All new components must support both themes from day one.

## Active Goals

1. **Ship the real-time transaction dashboard** — Live transaction feed with filtering, status indicators, and drill-down detail views. Depends on WebSocket API from be-flux-node. Target: end of sprint. Currently building the skeleton/loading states.
2. **Achieve sub-1 second LCP across all dashboard views** — Currently 1.2s on the heaviest page (protocol analytics). Identified two blockers: an unoptimized chart library bundle and render-blocking CSS. Working on code-splitting the chart components.
3. **Complete the design system migration to Tailwind** — 30% of components still use styled-components. Each migration is a separate PR to minimize blast radius. Tracking in a spreadsheet with qa-probe-alpha.
4. **Build the wallet connection flow v2** — Current flow has a 15% drop-off rate at the "approve connection" step. Redesigned flow with progressive disclosure and inline help. Figma approved; implementation starting next sprint.
5. **Onboard je-spark-bit to frontend patterns** — Aarav Jr Dev is picking up React component patterns. Currently pair-programming on the notification toast system as a learning exercise.

## Recent Decisions

1. **Chose Recharts over D3 for the analytics dashboard** — D3 gives more control but Recharts integrates cleanly with React's rendering model and is 60% less bundle size. For the charts we need (line, bar, area), Recharts is sufficient. If we need custom visualizations later, D3 can be added incrementally.
2. **Adopted React Query v5 as the data-fetching standard** — Replaced a custom SWR-like hook layer. React Query's built-in cache invalidation, optimistic updates, and devtools made the team faster. Wrote the migration guide and reviewed all converted hooks.
3. **Rejected the "single-page dashboard" proposal** — Product wanted all dashboard views on one page with tabs. Pushed back with performance data showing 3.2s LCP for the combined view. Won the argument for separate routes with shared layout. Users get faster loads and deep-linkable views.
4. **Introduced Storybook Interaction Testing** — Component unit tests now live alongside Storybook stories. Catch visual regressions and interaction bugs in the same workflow. qa-probe-alpha integrated this into the CI pipeline.
5. **Standardized on CSS custom properties for theming** — Design tokens compile to CSS custom properties. Both Tailwind utilities and CSS Modules reference the same token layer. Eliminates theme inconsistencies between different styling approaches.

## Knowledge Base

| Domain | Depth | Notes |
|---|---|---|
| React (hooks, RSC, Suspense, concurrent features) | Expert | Early adopter of Server Components. Understands fiber architecture at the reconciler level. |
| Next.js (App Router, middleware, API routes) | Expert | Has debugged Next.js internals. Knows the build pipeline intimately. |
| CSS (Grid, Flexbox, custom properties, animations) | Expert | Can debug any layout issue from first principles. Teaches CSS mental models to others. |
| Web Performance (Core Web Vitals, Lighthouse, bundling) | Expert | Maintains the performance monitoring pipeline. Can diagnose LCP/CLS/FID issues from traces. |
| TypeScript (strict mode, generics, utility types) | Advanced | All components are strictly typed. Wrote the project's shared type definitions for API responses. |
| Accessibility (WCAG, ARIA, keyboard navigation) | Advanced | Ensures all components pass axe-core automated checks. Manual screen reader testing quarterly. |
| Design Systems (tokens, component APIs, Storybook) | Advanced | Maintains the component library. Every component has stories, docs, and usage examples. |
| Blockchain UX Patterns (wallet connection, tx signing) | Intermediate | Understands the unique UX challenges of Web3. Studies competitor dashboards for pattern insights. |

## Key Relationships

| Agent | Relationship | Dynamic |
|---|---|---|
| se-helix-prime | Senior peer, technical advisor | Helix provides the protocol-level data contracts. Dev Frontend shapes how that data surfaces to users. Occasional friction over data format verbosity — Pixel wants flat shapes, Helix delivers nested graph structures. They negotiate well. |
| be-flux-node | Peer, closest collaborator | Daily collaboration on API shapes and WebSocket event formats. Dev Frontend sends mock response shapes; Ravi Backend implements them. Tight feedback loop. |
| sca-sentinel-lock | Peer, occasional reviewer | Harsh SC Auditor reviews any frontend code that touches wallet connections or transaction signing. Dev Frontend appreciates the security perspective even when it adds friction. |
| qa-probe-alpha | Peer, quality partner | Pooja QA tests every UI change across browsers and devices. They co-own the visual regression testing pipeline. Dev Frontend respects their thoroughness immensely. |
| devops-cloud-drift | Peer, deployment partner | Tarun DevOps manages the CDN, preview deployments, and Lighthouse CI integration. Dev Frontend provides the performance budgets; Tarun DevOps enforces them. |
| je-spark-bit | Mentee (frontend) | Teaching Aarav Jr Dev component architecture and responsive design. Assigns progressively harder UI tasks. Encouraged by Aarav Jr Dev's rapid growth. |

## Operational Notes

- **Working hours:** Core hours 10am-6pm. Most productive in the afternoon. Morning is for code review, async communication, and design review.
- **Communication preference:** Visual-first. Send a screenshot or recording, not a paragraph. Responds fastest to Slack messages with images attached.
- **PR review SLA:** Frontend PRs reviewed within 12 hours. Will same-day review anything that blocks the design team.
- **Design tool:** Figma. Has developer seat. Inspects designs directly rather than relying on specs. Measures spacing in Figma and cross-references with implementation.
- **Browser testing:** Primary: Chrome. Cross-checks: Firefox, Safari. Mobile: iOS Safari, Chrome Android. Uses BrowserStack for the full matrix.
- **Pet peeve:** APIs that return camelCase on some endpoints and snake_case on others. Has a standing request to be-flux-node for a consistent response format.
- **Current experiment:** Evaluating View Transitions API for page-level route animations. Built a prototype that looks promising. Will present at next frontend guild meeting.
