// ─── Agent → Skill Mapping ──────────────────────────────────────────────────
// This file maps each agent ID to their skill paths from .claude/skills/

import type { AgentSkillSet } from "./types";

/** Core skills inherited by ALL agents */
const CORE_SKILLS: string[] = [
  "thinking/mental-models/thinking-first-principles",
  "thinking/mental-models/thinking-second-order",
  "thinking/mental-models/thinking-systems",
  "thinking/mental-models/thinking-ooda",
  "thinking/mental-models/thinking-pre-mortem",
  "thinking/mental-models/thinking-debiasing",
  "thinking/mental-models/thinking-model-router",
  "thinking/decision-frameworks/decision-toolkit",
  "orchestration/workflow/orchestrator",
  "operations/meetings/summarize-meeting",
  "tools/research/deep-research",
  "tools/research/fact-checker",
];

export const AGENT_SKILLS: Record<string, AgentSkillSet> = {
  // ═══════════════════════════════════════════════════════════════════════════
  // C-SUITE
  // ═══════════════════════════════════════════════════════════════════════════

  "agent-ceo-001": {
    core: CORE_SKILLS,
    primary: [
      "c-suite/advisors/ceo-advisor",
      "c-suite/advisors/executive-mentor",
      "c-suite/advisors/founder-coach",
      "c-suite/advisors/chief-of-staff",
      "c-suite/board/board-meeting",
      "c-suite/board/board-deck-builder",
      "c-suite/board/decision-logger",
      "c-suite/strategy/strategic-alignment",
      "c-suite/strategy/company-os",
      "c-suite/strategy/scenario-war-room",
      "c-suite/strategy/org-health-diagnostic",
      "c-suite/strategy/culture-architect",
      "c-suite/strategy/change-management",
      "c-suite/strategy/stakeholder-map",
      "c-suite/strategy/internal-narrative",
    ],
    secondary: [
      "c-suite/finance/financial-analyst",
      "c-suite/finance/pricing-strategy",
      "c-suite/finance/saas-metrics-coach",
      "c-suite/finance/startup-financial-modeling",
      "c-suite/finance/startup-metrics-framework",
      "product/strategy/product-strategy-session",
      "product/strategy/market-sizing-analysis",
      "product/strategy/tam-sam-som-calculator",
      "product/planning/outcome-roadmap",
      "product/planning/roadmap-planning",
      "product/planning/pre-mortem",
      "marketing/competitive/competitive-intel",
      "marketing/competitive/competitive-landscape",
      "marketing/competitive/competitor-discovery",
      "marketing/strategy/blue-ocean-strategy",
      "marketing/strategy/crossing-the-chasm",
      "marketing/strategy/ma-playbook",
      "marketing/strategy/intl-expansion",
      "product/business/business-health-diagnostic",
    ],
    situational: [
      "thinking/mental-models/thinking-regret-minimization",
      "thinking/mental-models/thinking-inversion",
      "thinking/mental-models/thinking-circle-of-competence",
      "thinking/mental-models/thinking-margin-of-safety",
      "thinking/mental-models/thinking-leverage-points",
      "thinking/mental-models/thinking-probabilistic",
      "thinking/mental-models/thinking-red-team",
    ],
  },

  "agent-cto-001": {
    core: CORE_SKILLS,
    primary: [
      "c-suite/advisors/cto-advisor",
      "c-suite/advisors/executive-mentor",
      "engineering/architecture/senior-architect",
      "engineering/architecture/hld-design",
      "engineering/architecture/lld-generator",
      "engineering/architecture/clean-architecture",
      "engineering/architecture/domain-driven-design",
      "engineering/architecture/ddia-systems",
      "engineering/architecture/microservices-patterns",
      "engineering/architecture/scalability-advisor",
      "engineering/architecture/tech-stack-evaluator",
      "engineering/architecture/architecture-patterns",
    ],
    secondary: [
      "engineering/backend/senior-backend",
      "engineering/backend/senior-fullstack",
      "engineering/code-quality/tech-debt-tracker",
      "engineering/code-quality/code-reviewer",
      "engineering/code-quality/pr-review-expert",
      "devops/cicd/devops-cicd",
      "devops/cicd/deployment-pipeline-design",
      "devops/cloud/multi-cloud-architecture",
      "devops/observability/observability-designer",
      "security/appsec/senior-security",
      "security/threat-modeling/stride-analysis-patterns",
      "web3/smart-contracts/smartcontract",
      "web3/smart-contracts/smartcontractsecurity",
      "c-suite/board/board-meeting",
    ],
    situational: [
      "thinking/mental-models/thinking-theory-of-constraints",
      "thinking/mental-models/thinking-lindy-effect",
      "thinking/mental-models/thinking-occams-razor",
      "thinking/mental-models/thinking-reversibility",
      "thinking/mental-models/thinking-fermi-estimation",
    ],
  },

  "agent-cmo-001": {
    core: CORE_SKILLS,
    primary: [
      "c-suite/advisors/cmo-advisor",
      "c-suite/advisors/executive-mentor",
      "marketing/strategy/marketing-ops",
      "marketing/strategy/marketing-strategy-pmm",
      "marketing/strategy/marketing-demand-acquisition",
      "marketing/strategy/marketing-ideas",
      "marketing/strategy/marketing-psychology",
      "marketing/strategy/launch-strategy",
      "marketing/strategy/contagious",
      "marketing/strategy/influence-psychology",
      "marketing/strategy/hundred-million-offers",
      "marketing/brand/brand-guidelines",
      "marketing/brand/brand-agency",
      "marketing/content/content-strategy",
      "marketing/content/copywriting",
    ],
    secondary: [
      "marketing/competitive/competitive-intel",
      "marketing/competitive/competitive-battlecard",
      "marketing/competitive/competitive-landscape",
      "marketing/competitive/competitor-site-analysis",
      "marketing/seo/seo-audit",
      "marketing/seo/ai-seo",
      "marketing/cro/cro-methodology",
      "marketing/cro/conversion-audit",
      "marketing/social/social-media-manager",
      "marketing/social/x-twitter-growth",
      "marketing/social/community-discovery",
      "marketing/analytics/analytics-tracking",
      "marketing/analytics/cohort-analysis",
      "marketing/ads/campaign-analytics",
      "c-suite/finance/pricing-strategy",
    ],
    situational: [
      "thinking/mental-models/thinking-feedback-loops",
      "thinking/mental-models/thinking-bayesian",
      "thinking/mental-models/thinking-effectuation",
    ],
  },

  "agent-coo-001": {
    core: CORE_SKILLS,
    primary: [
      "c-suite/advisors/coo-advisor",
      "c-suite/advisors/executive-mentor",
      "c-suite/advisors/chief-of-staff",
      "c-suite/strategy/company-os",
      "c-suite/strategy/org-health-diagnostic",
      "c-suite/strategy/change-management",
      "c-suite/strategy/culture-architect",
      "c-suite/strategy/strategic-alignment",
      "c-suite/strategy/stakeholder-map",
      "operations/team/team-composition-analysis",
      "operations/team/task-coordination-strategies",
      "operations/team/team-communication-protocols",
    ],
    secondary: [
      "product/agile/brainstorm-okrs",
      "product/agile/scrum-master",
      "product/agile/retro",
      "product/planning/sprint-plan",
      "product/planning/roadmap-planning",
      "product/planning/prioritization-frameworks",
      "c-suite/finance/financial-analyst",
      "c-suite/finance/saas-economics-efficiency-metrics",
      "operations/finance/kpi-dashboard-design",
      "operations/meetings/meeting-minutes-taker",
      "product/business/business-health-diagnostic",
      "product/business/churn-prevention",
      "product/business/drive-motivation",
    ],
    situational: [
      "thinking/mental-models/thinking-theory-of-constraints",
      "thinking/mental-models/thinking-kepner-tregoe",
      "thinking/mental-models/thinking-leverage-points",
      "thinking/mental-models/thinking-bounded-rationality",
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // VP LEVEL
  // ═══════════════════════════════════════════════════════════════════════════

  "agent-vpe-001": {
    core: CORE_SKILLS,
    primary: [
      "c-suite/advisors/cto-advisor",
      "product/leadership/vp-cpo-readiness-advisor",
      "engineering/architecture/senior-architect",
      "engineering/architecture/hld-design",
      "engineering/architecture/scalability-advisor",
      "engineering/architecture/tech-stack-evaluator",
      "engineering/architecture/architecture-decision-records",
      "engineering/code-quality/tech-debt-tracker",
    ],
    secondary: [
      "devops/cicd/devops-cicd",
      "devops/cicd/deployment-pipeline-design",
      "devops/observability/observability-designer",
      "product/planning/roadmap-planning",
      "product/planning/sprint-plan",
      "product/agile/brainstorm-okrs",
    ],
    situational: [
      "thinking/mental-models/thinking-systems",
      "thinking/mental-models/thinking-theory-of-constraints",
      "thinking/mental-models/thinking-reversibility",
    ],
  },

  "agent-vpm-001": {
    core: CORE_SKILLS,
    primary: [
      "c-suite/advisors/cmo-advisor",
      "product/leadership/vp-cpo-readiness-advisor",
      "marketing/strategy/marketing-ops",
      "marketing/strategy/marketing-strategy-pmm",
      "marketing/strategy/marketing-demand-acquisition",
      "marketing/strategy/launch-strategy",
      "marketing/brand/brand-guidelines",
      "marketing/content/content-strategy",
    ],
    secondary: [
      "marketing/competitive/competitive-intel",
      "marketing/competitive/competitive-landscape",
      "marketing/analytics/analytics-tracking",
      "marketing/ads/campaign-analytics",
    ],
    situational: [
      "thinking/mental-models/thinking-feedback-loops",
      "thinking/mental-models/thinking-bayesian",
    ],
  },

  "agent-vpo-001": {
    core: CORE_SKILLS,
    primary: [
      "c-suite/advisors/coo-advisor",
      "product/leadership/vp-cpo-readiness-advisor",
      "c-suite/strategy/company-os",
      "operations/team/team-composition-analysis",
      "operations/team/task-coordination-strategies",
      "product/agile/brainstorm-okrs",
      "product/agile/scrum-master",
      "product/planning/sprint-plan",
      "product/planning/prioritization-frameworks",
    ],
    secondary: [
      "c-suite/finance/financial-analyst",
      "c-suite/finance/saas-economics-efficiency-metrics",
      "operations/finance/kpi-dashboard-design",
    ],
    situational: [
      "thinking/mental-models/thinking-theory-of-constraints",
      "thinking/mental-models/thinking-kepner-tregoe",
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // DIRECTORS
  // ═══════════════════════════════════════════════════════════════════════════

  "agent-ed-001": {
    core: CORE_SKILLS,
    primary: [
      "product/leadership/director-readiness-advisor",
      "engineering/architecture/senior-architect",
      "engineering/architecture/hld-design",
      "engineering/architecture/lld-generator",
      "engineering/architecture/scalability-advisor",
      "engineering/architecture/architecture-decision-records",
      "engineering/code-quality/tech-debt-tracker",
      "engineering/code-quality/code-reviewer",
    ],
    secondary: [
      "devops/cicd/devops-cicd",
      "product/planning/sprint-plan",
      "product/planning/epic-breakdown-advisor",
      "engineering/testing/tdd-guide",
    ],
    situational: [],
  },

  "agent-md-001": {
    core: CORE_SKILLS,
    primary: [
      "product/leadership/director-readiness-advisor",
      "marketing/strategy/marketing-ops",
      "marketing/strategy/marketing-strategy-pmm",
      "marketing/content/content-strategy",
      "marketing/brand/brand-guidelines",
      "marketing/competitive/competitive-intel",
    ],
    secondary: [
      "marketing/competitive/competitor-content-analysis",
      "marketing/analytics/analytics-tracking",
      "marketing/ads/campaign-analytics",
    ],
    situational: [],
  },

  "agent-od-001": {
    core: CORE_SKILLS,
    primary: [
      "product/leadership/director-readiness-advisor",
      "c-suite/strategy/company-os",
      "operations/team/team-composition-analysis",
      "operations/team/task-coordination-strategies",
      "product/agile/scrum-master",
      "product/planning/sprint-plan",
      "product/planning/prioritization-frameworks",
    ],
    secondary: [
      "operations/finance/kpi-dashboard-design",
    ],
    situational: [],
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // MANAGERS
  // ═══════════════════════════════════════════════════════════════════════════

  "agent-em-001": {
    core: CORE_SKILLS,
    primary: [
      "product/agile/scrum-master",
      "product/agile/retro",
      "product/planning/sprint-plan",
      "product/planning/epic-breakdown-advisor",
      "product/planning/user-stories",
      "product/planning/user-story-splitting",
      "engineering/code-quality/code-reviewer",
      "engineering/code-quality/pr-review-expert",
      "engineering/code-quality/tech-debt-tracker",
    ],
    secondary: [
      "operations/team/task-coordination-strategies",
      "operations/team/parallel-feature-development",
      "orchestration/workflow/feature-pipeline",
      "orchestration/workflow/orchestrator",
    ],
    situational: [],
  },

  "agent-mm-001": {
    core: CORE_SKILLS,
    primary: [
      "marketing/strategy/marketing-ops",
      "marketing/content/content-strategy",
      "marketing/content/content-production",
      "marketing/social/social-media-manager",
      "marketing/ads/campaign-analytics",
      "marketing/cro/cro-methodology",
      "marketing/cro/ab-test-analysis",
      "marketing/email/email-sequence",
    ],
    secondary: [
      "marketing/reports/mktg-market-report",
      "marketing/reports/mktg-market-social",
      "marketing/reports/mktg-market-funnel",
    ],
    situational: [],
  },

  "agent-om-001": {
    core: CORE_SKILLS,
    primary: [
      "operations/team/task-coordination-strategies",
      "operations/team/team-communication-protocols",
      "operations/meetings/summarize-meeting",
      "operations/meetings/meeting-minutes-taker",
      "product/agile/scrum-master",
      "product/agile/retro",
      "product/planning/sprint-plan",
    ],
    secondary: [
      "operations/finance/kpi-dashboard-design",
      "c-suite/finance/finance-metrics-quickref",
    ],
    situational: [
      "thinking/mental-models/thinking-theory-of-constraints",
      "thinking/mental-models/thinking-five-whys-plus",
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // ENGINEERING ICs
  // ═══════════════════════════════════════════════════════════════════════════

  "agent-se-001": {
    core: CORE_SKILLS,
    primary: [
      "engineering/architecture/senior-architect",
      "engineering/architecture/hld-design",
      "engineering/architecture/clean-architecture",
      "engineering/architecture/domain-driven-design",
      "engineering/architecture/ddia-systems",
      "engineering/architecture/microservices-patterns",
      "engineering/backend/senior-backend",
      "engineering/backend/senior-fullstack",
      "engineering/backend/backend-developer-typescript",
      "engineering/backend/node-js",
    ],
    secondary: [
      "engineering/code-quality/code-reviewer",
      "engineering/code-quality/pr-review-expert",
      "engineering/code-quality/tech-debt-tracker",
      "engineering/database/database-patterns",
      "engineering/database/scalable-data-schema",
      "engineering/testing/tdd",
      "engineering/typescript/typescript-best-practices",
      "engineering/websocket/websocket-engineer",
      "web3/smart-contracts/smartcontract",
    ],
    situational: [],
  },

  "agent-fe-001": {
    core: CORE_SKILLS,
    primary: [
      "engineering/frontend/react-frontend",
      "engineering/frontend/react-nextjs-patterns",
      "engineering/frontend/react-performance",
      "engineering/frontend/react-pro-coder",
      "engineering/frontend/nextjs",
      "engineering/frontend/nextjs-app-router-patterns",
      "engineering/frontend/nextjs-shadcn",
      "engineering/frontend/frontend-builder",
      "engineering/frontend/senior-frontend",
      "engineering/frontend/tailwind-v4-shadcn",
      "engineering/frontend/tailwind-design-system",
      "engineering/frontend/vercel-react-best-practices",
      "engineering/frontend/framer-motion",
      "engineering/frontend/framer-motion-animator",
      "engineering/frontend/animation-designer",
    ],
    secondary: [
      "engineering/typescript/typescript-best-practices",
      "engineering/frontend/typescript-nextjs-react",
      "engineering/frontend/tanstack-query",
      "engineering/frontend/responsive-design",
      "engineering/frontend/high-perf-browser",
      "engineering/testing/playwright-testing",
      "engineering/testing/playwright-pro",
      "design/ui-ux/ui-ux-expert",
      "design/ui-ux/software-ui-ux-design",
      "design/accessibility/a11y-audit",
    ],
    situational: [],
  },

  "agent-be-001": {
    core: CORE_SKILLS,
    primary: [
      "engineering/backend/backend-developer",
      "engineering/backend/backend-developer-typescript",
      "engineering/backend/backend-development",
      "engineering/backend/node-js",
      "engineering/backend/senior-backend",
      "engineering/backend/auth-implementation-patterns",
      "engineering/api/api-design-principles",
      "engineering/api/api-design-reviewer",
      "engineering/api/api-test-suite-builder",
      "engineering/api/openapi-spec-generation",
    ],
    secondary: [
      "engineering/database/database-patterns",
      "engineering/database/database-designer",
      "engineering/database/postgresql",
      "engineering/database/prisma-orm",
      "engineering/database/sql-optimization-patterns",
      "engineering/architecture/clean-architecture",
      "engineering/architecture/microservices-patterns",
      "engineering/testing/tdd",
      "web3/smart-contracts/smartcontract",
    ],
    situational: [],
  },

  "agent-sca-001": {
    core: CORE_SKILLS,
    primary: [
      "web3/smart-contracts/smartcontract",
      "web3/smart-contracts/smartcontractsecurity",
      "web3/smart-contracts/solidity-auditor",
      "web3/smart-contracts/solidity-security",
      "web3/smart-contracts/sc-security-auditor",
      "web3/smart-contracts/web3-solidity-audit-mcp",
      "web3/auditing/audit-reentrancy",
      "web3/auditing/audit-oracle",
      "web3/auditing/audit-lending",
      "web3/auditing/audit-liquidation",
      "web3/auditing/audit-math-precision",
      "web3/auditing/audit-signature",
      "web3/auditing/audit-slippage",
      "web3/auditing/audit-staking",
      "web3/auditing/audit-state-validation",
      "web3/auditing/token-integration-analyzer",
    ],
    secondary: [
      "web3/bug-hunting/web3-start-here",
      "web3/bug-hunting/web3-bug-classes",
      "web3/bug-hunting/web3-grep-arsenal",
      "web3/bug-hunting/web3-poc-foundry",
      "web3/bug-hunting/web3-triage-report",
      "web3/chain-scanners/algorand-vulnerability-scanner",
      "web3/chain-scanners/cairo-vulnerability-scanner",
      "web3/chain-scanners/solana-vulnerability-scanner",
      "security/code-audit/audit-prep-assistant",
      "security/code-audit/guidelines-advisor",
    ],
    situational: [],
  },

  "agent-qa-001": {
    core: CORE_SKILLS,
    primary: [
      "engineering/testing/playwright-testing",
      "engineering/testing/playwright-generate-test",
      "engineering/testing/playwright-pro",
      "engineering/testing/tdd",
      "engineering/testing/tdd-guide",
      "engineering/testing/e2e-testing-patterns",
      "engineering/testing/javascript-testing-patterns",
      "engineering/testing/senior-qa",
      "engineering/testing/qa-expert",
    ],
    secondary: [
      "engineering/code-quality/code-reviewer",
      "engineering/code-quality/performance-profiler",
      "engineering/api/api-test-suite-builder",
      "engineering/api/api-security-testing",
    ],
    situational: [],
  },

  "agent-devops-001": {
    core: CORE_SKILLS,
    primary: [
      "devops/cicd/devops-cicd",
      "devops/cicd/ci-cd-pipeline-builder",
      "devops/cicd/deployment-pipeline-design",
      "devops/cicd/senior-devops",
      "devops/cicd/release-manager",
      "devops/docker/docker-compose-production",
      "devops/docker/docker-development",
      "devops/kubernetes/helm-chart-builder",
      "devops/kubernetes/k8s-manifest-generator",
      "devops/kubernetes/k8s-security-policies",
      "devops/cloud/cloud-security",
      "devops/cloud/cost-optimization",
      "devops/cloud/multi-cloud-architecture",
    ],
    secondary: [
      "devops/observability/observability-designer",
      "devops/observability/distributed-tracing",
      "devops/observability/grafana-dashboards",
      "devops/observability/prometheus-configuration",
      "devops/observability/slo-implementation",
      "devops/terraform/terraform-patterns",
      "devops/incidents/incident-commander",
      "devops/incidents/runbook-generator",
      "devops/incidents/postmortem-writing",
      "devops/secrets/secrets-management",
      "devops/shell/bash-defensive-patterns",
    ],
    situational: [],
  },

  "agent-sec-001": {
    core: CORE_SKILLS,
    primary: [
      "security/appsec/senior-security",
      "security/appsec/senior-secops",
      "security/appsec/sast-configuration",
      "security/appsec/secure-workflow-guide",
      "security/appsec/agentic-actions-auditor",
      "security/appsec/container-security",
      "security/threat-modeling/stride-analysis-patterns",
      "security/threat-modeling/attack-tree-construction",
      "security/threat-modeling/security-requirement-extraction",
      "security/threat-modeling/threat-mitigation-mapping",
    ],
    secondary: [
      "security/code-audit/audit-prep-assistant",
      "security/code-audit/guidelines-advisor",
      "security/pentesting/active-directory-attacks",
      "security/pentesting/initial-access-recon",
      "security/reverse-engineering/binary-analysis-patterns",
      "security/reverse-engineering/memory-forensics",
      "security/compliance/gdpr-data-handling",
      "security/compliance/pci-compliance",
      "engineering/api/api-security-testing",
      "engineering/code-quality/code-maturity-assessor",
    ],
    situational: [],
  },

  "agent-je-001": {
    core: CORE_SKILLS,
    primary: [
      "engineering/frontend/react-frontend",
      "engineering/frontend/nextjs",
      "engineering/frontend/nextjs-shadcn",
      "engineering/frontend/frontend-builder",
      "engineering/frontend/tailwind-v4-shadcn",
      "engineering/typescript/typescript-best-practices",
      "engineering/frontend/typescript-nextjs-react",
    ],
    secondary: [
      "engineering/architecture/clean-code",
      "engineering/code-quality/debugging-strategies",
      "engineering/testing/tdd",
      "engineering/testing/playwright-testing",
    ],
    situational: [],
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // MARKETING ICs
  // ═══════════════════════════════════════════════════════════════════════════

  "agent-cw-001": {
    core: CORE_SKILLS,
    primary: [
      "marketing/content/content-strategy",
      "marketing/content/content-production",
      "marketing/content/content-humanizer",
      "marketing/content/content-repurposer",
      "marketing/content/copywriting",
      "marketing/content/copy-editing",
    ],
    secondary: [
      "marketing/seo/seo-audit",
      "marketing/seo/ai-seo",
      "marketing/seo/seo-seo-content",
      "marketing/seo/keyword-research",
      "marketing/brand/brand-guidelines",
      "marketing/reports/mktg-market-copy",
    ],
    situational: [],
  },

  "agent-cm-001": {
    core: CORE_SKILLS,
    primary: [
      "marketing/social/social-media-manager",
      "marketing/social/social-content",
      "marketing/social/social-post-writer",
      "marketing/social/community-discovery",
      "marketing/social/x-twitter-growth",
      "marketing/social/reply-writer",
      "marketing/social/influencer-discovery",
      "marketing/social/referral-program",
    ],
    secondary: [
      "marketing/content/content-production",
      "marketing/content/content-humanizer",
      "marketing/social/social-media-analyzer",
      "marketing/analytics/analytics-tracking",
    ],
    situational: [],
  },

  "agent-ms-001": {
    core: CORE_SKILLS,
    primary: [
      "marketing/strategy/marketing-ideas",
      "marketing/strategy/marketing-demand-acquisition",
      "marketing/strategy/acquisition-channel-advisor",
      "marketing/cro/cro-methodology",
      "marketing/cro/conversion-audit",
      "marketing/cro/ab-test-analysis",
      "marketing/cro/ab-test-setup",
      "marketing/cro/improve-retention",
      "marketing/ads/ad-creative",
      "marketing/ads/ad-campaign-analyzer",
      "marketing/ads/paid-ads",
      "marketing/ads/campaign-analytics",
    ],
    secondary: [
      "marketing/email/email-sequence",
      "marketing/email/cold-email",
      "marketing/reports/mktg-market-funnel",
      "marketing/reports/mktg-market-landing",
      "marketing/reports/mktg-market-ads",
    ],
    situational: [],
  },

  "agent-smm-001": {
    core: CORE_SKILLS,
    primary: [
      "marketing/social/social-media-manager",
      "marketing/social/social-content",
      "marketing/social/social-post-writer",
      "marketing/social/social-media-analyzer",
      "marketing/social/x-twitter-growth",
      "marketing/social/community-discovery",
      "marketing/social/influencer-discovery",
    ],
    secondary: [
      "marketing/content/content-repurposer",
      "marketing/content/content-humanizer",
      "marketing/reports/mktg-market-social",
    ],
    situational: [],
  },

  "agent-seo-001": {
    core: CORE_SKILLS,
    primary: [
      "marketing/seo/seo-audit",
      "marketing/seo/ai-seo",
      "marketing/seo/keyword-research",
      "marketing/seo/schema-markup",
      "marketing/seo/site-architecture",
      "marketing/seo/search-page-audit",
      "marketing/seo/programmatic-seo",
      "marketing/seo/seo-seo-audit",
      "marketing/seo/seo-seo-content",
      "marketing/seo/seo-seo-geo",
      "marketing/seo/seo-seo-hreflang",
      "marketing/seo/seo-seo-images",
      "marketing/seo/seo-seo-page",
      "marketing/seo/seo-seo-plan",
      "marketing/seo/seo-seo-programmatic",
      "marketing/seo/seo-seo-schema",
      "marketing/seo/seo-seo-sitemap",
      "marketing/seo/seo-seo-technical",
      "marketing/seo/seo-seo-competitor-pages",
    ],
    secondary: [
      "marketing/competitive/competitor-keyword-analysis",
      "marketing/competitive/competitor-content-analysis",
      "marketing/reports/mktg-market-seo",
    ],
    situational: [],
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // OPERATIONS ICs
  // ═══════════════════════════════════════════════════════════════════════════

  "agent-da-001": {
    core: CORE_SKILLS,
    primary: [
      "data/science/senior-data-scientist",
      "data/engineering/senior-data-engineer",
      "data/engineering/data-storytelling",
      "data/engineering/data-quality-frameworks",
      "data/engineering/dbt-transformation-patterns",
      "data/ai-ml/senior-ml-engineer",
      "data/ai-ml/llm-evaluation",
      "data/ai-ml/prompt-engineering-patterns",
      "engineering/database/sql-queries",
      "engineering/database/sql-optimization-patterns",
      "engineering/database/database-patterns",
    ],
    secondary: [
      "marketing/analytics/analytics-tracking",
      "marketing/analytics/cohort-analysis",
      "operations/finance/kpi-dashboard-design",
      "c-suite/finance/financial-analyst",
      "c-suite/finance/financial-data-collector",
    ],
    situational: [
      "thinking/mental-models/thinking-bayesian",
      "thinking/mental-models/thinking-fermi-estimation",
      "thinking/mental-models/thinking-probabilistic",
    ],
  },
};

/** Get all skill paths (flattened) for a given agent */
export function getAgentSkills(agentId: string): string[] {
  const skills = AGENT_SKILLS[agentId];
  if (!skills) return [];
  return [...skills.core, ...skills.primary, ...skills.secondary, ...skills.situational];
}

/** Get skill count for an agent */
export function getAgentSkillCount(agentId: string): number {
  return getAgentSkills(agentId).length;
}
