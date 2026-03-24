# Vanna Protocol - Mission Control Dashboard: Complete Implementation Plan

## Context

Vanna Protocol needs a full-stack **Mission Control Dashboard** to manage an AI agent army that will automate business operations, marketing, and development workflows. The dashboard is the control center -- agents will be created later and plugged in. The dashboard must follow Vanna brand guidelines (violet/rose palette, Plus Jakarta Sans, dark theme, DeFi-grade professional aesthetic).

This is a **greenfield project** in: `C:/Users/dell/Desktop/vanna_ai_dashboard/`

---

## 1. Tech Stack

| Layer | Technology | Version | Why |
|-------|-----------|---------|-----|
| **Framework** | Next.js (App Router) | 15.x | Server Components by default, streaming SSR, route handlers for API, Server Actions for mutations |
| **UI Library** | React | 19.x | Server Components, `use()` hook, improved Suspense, concurrent features |
| **Language** | TypeScript | 5.x | Full-stack type safety, Prisma-generated types flow to frontend |
| **Styling** | Tailwind CSS | v4 | CSS-first config via `@theme`, CSS variables for theming, Rust compiler for speed |
| **Components** | shadcn/ui | Latest | Full ownership, Tailwind-native, excellent Sidebar/DataTable/Chart components |
| **Graphs** | React Flow (XyFlow) | 12.x | Node-based graph visualization for org chart + workflow delegation chains |
| **Charts** | Recharts | 2.x | Composable React charting for analytics dashboards |
| **Client State** | Zustand | 5.x | Lightweight (3KB), module-first design for UI state (sidebar, modals, filters) |
| **Server State** | TanStack Query | 5.x | Caching, auto-revalidation, optimistic updates, WebSocket integration |
| **ORM** | Prisma | 6.x | Type-safe DB access, auto-generated types, migration system, PostgreSQL support |
| **Database** | PostgreSQL | 16.x | JSONB for flexible config, recursive CTEs for hierarchy, robust relational |
| **Cache/PubSub** | Redis | 7.x | Pub/sub for real-time events, caching, rate limiting, session storage |
| **Auth** | Auth.js (NextAuth) | v5 | First-class App Router support, Prisma adapter, single `auth()` function |
| **Real-time (Push)** | Server-Sent Events (SSE) | - | Server-to-client push via ReadableStream, works natively with Next.js |
| **Real-time (Bidir)** | WebSocket (ws) | - | Bidirectional chat, typing indicators. Standalone server alongside Next.js |
| **Package Manager** | pnpm | Latest | Fast, disk-efficient |
| **Testing** | Vitest + Playwright | Latest | Fast unit/integration + E2E testing |
| **Dev Infra** | Docker Compose | - | Local PostgreSQL + Redis |
| **Font** | Plus Jakarta Sans | Google Fonts | Brand-required primary font |

---

## 2. Project Structure

```
vanna_ai_dashboard/
├── .env                          # Environment variables (DB_URL, REDIS_URL, NEXTAUTH_SECRET)
├── .env.example                  # Template without secrets
├── docker-compose.yml            # PostgreSQL + Redis for local dev
├── next.config.ts                # Next.js configuration
├── package.json
├── pnpm-lock.yaml
├── postcss.config.mjs
├── tailwind.config.ts            # Minimal (Tailwind v4 is CSS-first)
├── tsconfig.json
├── prisma/
│   ├── schema.prisma             # Database schema
│   ├── seed.ts                   # Seed data (default agents, hierarchy)
│   └── migrations/               # Auto-generated migrations
├── public/
│   ├── fonts/                    # Plus Jakarta Sans (self-hosted)
│   ├── images/
│   │   ├── vanna-logo.svg
│   │   └── agent-avatars/        # Default avatars per role
│   └── favicon.ico
├── src/
│   ├── app/                      # Next.js App Router
│   │   ├── globals.css           # Tailwind v4 @theme, CSS variables, brand colors
│   │   ├── layout.tsx            # Root layout: fonts, providers, ThemeProvider
│   │   ├── page.tsx              # Redirect to /dashboard
│   │   ├── (auth)/               # Route group: authentication pages
│   │   │   ├── layout.tsx        # Auth-specific layout (centered, minimal)
│   │   │   ├── login/
│   │   │   │   └── page.tsx
│   │   │   ├── register/
│   │   │   │   └── page.tsx
│   │   │   └── forgot-password/
│   │   │       └── page.tsx
│   │   ├── (dashboard)/          # Route group: all authenticated pages
│   │   │   ├── layout.tsx        # Dashboard layout: Sidebar + TopBar + Main
│   │   │   ├── dashboard/
│   │   │   │   └── page.tsx      # Main Mission Control overview
│   │   │   ├── hierarchy/
│   │   │   │   └── page.tsx      # Org chart view (React Flow)
│   │   │   ├── agents/
│   │   │   │   ├── page.tsx      # Agent Registry (table/grid of all agents)
│   │   │   │   ├── new/
│   │   │   │   │   └── page.tsx  # Create new agent form
│   │   │   │   └── [agentId]/
│   │   │   │       ├── page.tsx  # Individual agent detail page
│   │   │   │       ├── stats/
│   │   │   │       │   └── page.tsx  # Agent performance stats
│   │   │   │       ├── config/
│   │   │   │       │   └── page.tsx  # Agent model configuration
│   │   │   │       ├── tasks/
│   │   │   │       │   └── page.tsx  # Agent's assigned tasks
│   │   │   │       └── logs/
│   │   │   │           └── page.tsx  # Agent activity logs
│   │   │   ├── communications/
│   │   │   │   ├── page.tsx      # Communication Hub (all channels)
│   │   │   │   ├── channels/
│   │   │   │   │   └── [channelId]/
│   │   │   │   │       └── page.tsx  # Individual channel chat room
│   │   │   │   └── direct/
│   │   │   │       └── [conversationId]/
│   │   │   │           └── page.tsx  # Direct agent-to-agent chat
│   │   │   ├── tasks/
│   │   │   │   ├── page.tsx      # Task Board (Kanban + List views)
│   │   │   │   └── [taskId]/
│   │   │   │       └── page.tsx  # Task detail page
│   │   │   ├── workflows/
│   │   │   │   ├── page.tsx      # Workflow Visualizer (delegation chains)
│   │   │   │   └── [workflowId]/
│   │   │   │       └── page.tsx  # Individual workflow detail
│   │   │   ├── analytics/
│   │   │   │   ├── page.tsx      # Analytics Dashboard (overview)
│   │   │   │   ├── costs/
│   │   │   │   │   └── page.tsx  # API cost tracking per model
│   │   │   │   └── performance/
│   │   │   │       └── page.tsx  # Performance metrics deep-dive
│   │   │   ├── models/
│   │   │   │   └── page.tsx      # Model Configuration management
│   │   │   ├── teams/
│   │   │   │   ├── page.tsx      # Team overview (all departments)
│   │   │   │   └── [teamId]/
│   │   │   │       └── page.tsx  # Per-department dashboard
│   │   │   ├── logs/
│   │   │   │   └── page.tsx      # Logs & Audit Trail
│   │   │   ├── command/
│   │   │   │   └── page.tsx      # Command input (give orders to CEO agent)
│   │   │   └── settings/
│   │   │       ├── page.tsx      # General settings
│   │   │       ├── profile/
│   │   │       │   └── page.tsx
│   │   │       └── api-keys/
│   │   │           └── page.tsx  # Manage AI model API keys
│   │   └── api/                  # API Route Handlers
│   │       ├── auth/
│   │       │   └── [...nextauth]/
│   │       │       └── route.ts  # Auth.js catch-all route
│   │       ├── agents/
│   │       │   ├── route.ts      # GET (list), POST (create)
│   │       │   └── [agentId]/
│   │       │       ├── route.ts  # GET, PUT, DELETE single agent
│   │       │       ├── status/
│   │       │       │   └── route.ts  # PATCH agent status
│   │       │       └── config/
│   │       │           └── route.ts  # GET/PUT model configuration
│   │       ├── tasks/
│   │       │   ├── route.ts      # GET (list), POST (create)
│   │       │   └── [taskId]/
│   │       │       ├── route.ts  # GET, PUT, DELETE
│   │       │       └── delegate/
│   │       │           └── route.ts  # POST delegation action
│   │       ├── communications/
│   │       │   ├── channels/
│   │       │   │   ├── route.ts  # GET, POST channels
│   │       │   │   └── [channelId]/
│   │       │   │       ├── route.ts      # GET channel details
│   │       │   │       └── messages/
│   │       │   │           └── route.ts  # GET, POST messages
│   │       │   └── direct/
│   │       │       └── route.ts  # POST start direct conversation
│   │       ├── commands/
│   │       │   └── route.ts      # POST command to CEO agent
│   │       ├── workflows/
│   │       │   ├── route.ts      # GET workflows
│   │       │   └── [workflowId]/
│   │       │       └── route.ts  # GET workflow detail
│   │       ├── analytics/
│   │       │   ├── overview/
│   │       │   │   └── route.ts  # GET dashboard metrics
│   │       │   ├── costs/
│   │       │   │   └── route.ts  # GET cost data
│   │       │   └── performance/
│   │       │       └── route.ts  # GET performance metrics
│   │       ├── models/
│   │       │   └── route.ts      # GET available models, POST new model config
│   │       ├── logs/
│   │       │   └── route.ts      # GET audit logs
│   │       ├── teams/
│   │       │   └── route.ts      # GET teams
│   │       └── events/
│   │           └── stream/
│   │               └── route.ts  # SSE endpoint for real-time updates
│   ├── components/
│   │   ├── ui/                   # shadcn/ui components (auto-generated)
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── sidebar.tsx
│   │   │   ├── data-table.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── dropdown-menu.tsx
│   │   │   ├── badge.tsx
│   │   │   ├── avatar.tsx
│   │   │   ├── tabs.tsx
│   │   │   ├── command.tsx       # cmdk-based command palette
│   │   │   ├── chart.tsx         # shadcn chart wrapper
│   │   │   ├── toast.tsx
│   │   │   ├── input.tsx
│   │   │   ├── textarea.tsx
│   │   │   ├── select.tsx
│   │   │   ├── form.tsx
│   │   │   ├── separator.tsx
│   │   │   ├── skeleton.tsx
│   │   │   ├── scroll-area.tsx
│   │   │   ├── popover.tsx
│   │   │   └── ... (others as needed)
│   │   ├── layout/
│   │   │   ├── app-sidebar.tsx       # Main sidebar navigation
│   │   │   ├── top-bar.tsx           # Top bar with search, notifications, user menu
│   │   │   ├── breadcrumbs.tsx       # Dynamic breadcrumb navigation
│   │   │   ├── command-palette.tsx   # Global command palette (Cmd+K)
│   │   │   └── notification-bell.tsx # Real-time notification indicator
│   │   ├── dashboard/
│   │   │   ├── mission-control-grid.tsx   # Main dashboard grid layout
│   │   │   ├── agent-status-overview.tsx  # Summary cards: active/idle/error counts
│   │   │   ├── active-tasks-widget.tsx    # Recent tasks mini-list
│   │   │   ├── cost-tracker-widget.tsx    # API spend mini-chart
│   │   │   ├── recent-comms-widget.tsx    # Recent communications feed
│   │   │   ├── system-health-widget.tsx   # Overall system health indicator
│   │   │   └── quick-command-widget.tsx   # Inline command input
│   │   ├── agents/
│   │   │   ├── agent-card.tsx            # Agent card for grid view
│   │   │   ├── agent-table.tsx           # Agent data table for list view
│   │   │   ├── agent-status-badge.tsx    # Status indicator (active/idle/error/offline)
│   │   │   ├── agent-create-form.tsx     # Multi-step agent creation form
│   │   │   ├── agent-detail-header.tsx   # Agent page header with avatar, role, status
│   │   │   ├── agent-model-config.tsx    # Model assignment configuration panel
│   │   │   ├── agent-activity-feed.tsx   # Real-time activity log for single agent
│   │   │   ├── agent-metrics-cards.tsx   # Performance KPI cards
│   │   │   └── agent-sub-agents-list.tsx # List of agents reporting to this agent
│   │   ├── hierarchy/
│   │   │   ├── org-chart.tsx             # React Flow-based org chart
│   │   │   ├── org-chart-node.tsx        # Custom node component for org chart
│   │   │   ├── org-chart-edge.tsx        # Custom edge (connection line) component
│   │   │   ├── org-chart-controls.tsx    # Zoom/filter/search controls
│   │   │   └── org-chart-minimap.tsx     # Minimap for large hierarchies
│   │   ├── communications/
│   │   │   ├── channel-list.tsx          # Sidebar list of channels
│   │   │   ├── chat-message.tsx          # Individual message bubble
│   │   │   ├── chat-message-list.tsx     # Scrollable message list
│   │   │   ├── chat-input-form.tsx       # Message composition form
│   │   │   ├── chat-thread.tsx           # Thread view for replies
│   │   │   ├── agent-avatar-group.tsx    # Grouped avatars for channel members
│   │   │   └── communication-search.tsx  # Search across communications
│   │   ├── tasks/
│   │   │   ├── task-board.tsx            # Kanban board container
│   │   │   ├── task-column.tsx           # Kanban column (status-based)
│   │   │   ├── task-card.tsx             # Individual task card
│   │   │   ├── task-list-view.tsx        # Table/list alternative view
│   │   │   ├── task-detail-panel.tsx     # Slide-over task detail
│   │   │   ├── task-delegation-tree.tsx  # Visual tree of delegation chain
│   │   │   ├── task-create-form.tsx      # Task creation form
│   │   │   └── task-filters.tsx          # Filter/sort controls
│   │   ├── workflows/
│   │   │   ├── workflow-graph.tsx         # React Flow delegation chain visualization
│   │   │   ├── workflow-node.tsx          # Custom node for workflow steps
│   │   │   ├── workflow-edge.tsx          # Custom edge showing delegation
│   │   │   ├── workflow-timeline.tsx      # Timeline view of workflow events
│   │   │   └── workflow-list.tsx          # List of all workflows
│   │   ├── analytics/
│   │   │   ├── cost-breakdown-chart.tsx   # Per-model cost chart
│   │   │   ├── performance-chart.tsx      # Task completion/response time charts
│   │   │   ├── agent-leaderboard.tsx      # Top-performing agents table
│   │   │   ├── error-rate-chart.tsx       # Error trend chart
│   │   │   ├── usage-heatmap.tsx          # Activity heatmap (24/7 operation view)
│   │   │   └── metric-card.tsx            # Reusable metric display card
│   │   ├── models/
│   │   │   ├── model-registry-table.tsx   # Table of available AI models
│   │   │   ├── model-assignment-form.tsx  # Assign models to agent capabilities
│   │   │   └── model-usage-chart.tsx      # Usage per model chart
│   │   ├── logs/
│   │   │   ├── log-viewer.tsx             # Searchable, filterable log viewer
│   │   │   ├── log-entry.tsx              # Individual log row
│   │   │   └── log-filters.tsx            # Filter controls
│   │   └── shared/
│   │       ├── loading-skeleton.tsx       # Reusable skeleton loaders
│   │       ├── empty-state.tsx            # Empty state illustrations
│   │       ├── error-boundary.tsx         # Error boundary wrapper
│   │       ├── confirm-dialog.tsx         # Reusable confirmation dialog
│   │       └── page-header.tsx            # Consistent page header
│   ├── hooks/
│   │   ├── use-agents.ts             # TanStack Query hooks for agent CRUD
│   │   ├── use-tasks.ts              # TanStack Query hooks for task CRUD
│   │   ├── use-channels.ts           # TanStack Query hooks for channels
│   │   ├── use-messages.ts           # TanStack Query hooks for messages
│   │   ├── use-analytics.ts          # TanStack Query hooks for analytics
│   │   ├── use-workflows.ts          # TanStack Query hooks for workflows
│   │   ├── use-event-stream.ts       # SSE connection hook
│   │   ├── use-websocket.ts          # WebSocket connection hook
│   │   ├── use-real-time-agent-status.ts  # Subscribe to agent status changes
│   │   ├── use-command.ts            # Command input handling
│   │   └── use-debounce.ts           # Debounce utility hook
│   ├── lib/
│   │   ├── db.ts                     # Prisma client singleton
│   │   ├── redis.ts                  # Redis client singleton
│   │   ├── auth.ts                   # Auth.js configuration
│   │   ├── auth.config.ts            # Auth.js provider config (no adapter)
│   │   ├── events.ts                 # Event emitter / Redis pub/sub wrapper
│   │   ├── utils.ts                  # Utility functions (cn, formatDate, etc.)
│   │   ├── constants.ts              # App-wide constants
│   │   ├── validations/
│   │   │   ├── agent.ts              # Zod schemas for agent data
│   │   │   ├── task.ts               # Zod schemas for task data
│   │   │   ├── message.ts            # Zod schemas for messages
│   │   │   └── command.ts            # Zod schemas for commands
│   │   ├── actions/
│   │   │   ├── agent-actions.ts      # Server Actions for agent mutations
│   │   │   ├── task-actions.ts       # Server Actions for task mutations
│   │   │   ├── command-actions.ts    # Server Actions for command dispatch
│   │   │   └── channel-actions.ts    # Server Actions for channel mutations
│   │   └── data/
│   │       ├── agents.ts             # Data access functions for agents
│   │       ├── tasks.ts              # Data access functions for tasks
│   │       ├── messages.ts           # Data access functions for messages
│   │       ├── workflows.ts          # Data access functions for workflows
│   │       ├── analytics.ts          # Data aggregation queries
│   │       └── hierarchy.ts          # Hierarchy traversal queries
│   ├── stores/
│   │   ├── ui-store.ts              # Zustand: sidebar state, modals, view preferences
│   │   ├── notification-store.ts    # Zustand: real-time notification queue
│   │   └── command-store.ts         # Zustand: command palette state
│   ├── types/
│   │   ├── agent.ts                 # Agent-related TypeScript types
│   │   ├── task.ts                  # Task-related types
│   │   ├── communication.ts         # Chat/channel types
│   │   ├── workflow.ts              # Workflow types
│   │   ├── analytics.ts             # Analytics/metrics types
│   │   ├── hierarchy.ts             # Hierarchy/org types
│   │   ├── model.ts                 # AI model configuration types
│   │   └── events.ts                # Real-time event types
│   └── config/
│       ├── navigation.ts            # Sidebar navigation items
│       ├── roles.ts                 # Agent role definitions & hierarchy levels
│       ├── models.ts                # Available AI model definitions
│       └── brand.ts                 # Brand color constants, gradients
└── ws-server/                       # Standalone WebSocket server
    ├── index.ts                     # WebSocket server entry point
    ├── handlers/
    │   ├── chat-handler.ts          # Handle chat messages
    │   └── command-handler.ts       # Handle real-time commands
    └── package.json
```

---

## 3. Database Schema Design

### Design Decisions
- **Self-referential hierarchy**: `Agent` has `parentAgentId` pointing to itself, forming a tree
- **Flexible model config**: Each agent can have multiple `AgentModelConfig` entries for different capabilities (reasoning, coding, writing, etc.)
- **JSONB for extensibility**: `metadata` fields on several models allow schema-less extensions
- **Soft deletes**: `deletedAt` on critical models rather than hard deletes
- **Audit trail**: Dedicated `AuditLog` model captures all mutations

### Complete Prisma Schema

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ─── Authentication ─────────────────────────────────────────────

model User {
  id            String    @id @default(cuid())
  name          String?
  email         String    @unique
  emailVerified DateTime?
  image         String?
  password      String?   // Hashed, for credentials provider
  role          UserRole  @default(OPERATOR)
  accounts      Account[]
  sessions      Session[]
  commands      Command[]
  auditLogs     AuditLog[]
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
}

model Account {
  id                String  @id @default(cuid())
  userId            String
  type              String
  provider          String
  providerAccountId String
  refresh_token     String? @db.Text
  access_token      String? @db.Text
  expires_at        Int?
  token_type        String?
  scope             String?
  id_token          String? @db.Text
  session_state     String?
  user              User    @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([provider, providerAccountId])
}

model Session {
  id           String   @id @default(cuid())
  sessionToken String   @unique
  userId       String
  expires      DateTime
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model VerificationToken {
  identifier String
  token      String   @unique
  expires    DateTime

  @@unique([identifier, token])
}

enum UserRole {
  ADMIN
  OPERATOR
  VIEWER
}

// ─── Agent Hierarchy ────────────────────────────────────────────

model Agent {
  id              String       @id @default(cuid())
  name            String
  slug            String       @unique  // URL-friendly identifier
  avatar          String?      // URL to avatar image
  description     String?      @db.Text
  role            AgentRole
  hierarchyLevel  HierarchyLevel
  status          AgentStatus  @default(OFFLINE)
  isActive        Boolean      @default(true)

  // Self-referential hierarchy
  parentAgentId   String?
  parentAgent     Agent?       @relation("AgentHierarchy", fields: [parentAgentId], references: [id])
  childAgents     Agent[]      @relation("AgentHierarchy")

  // Team/Department association
  teamId          String?
  team            Team?        @relation(fields: [teamId], references: [id])

  // Model configuration (one agent can use multiple models for different capabilities)
  modelConfigs    AgentModelConfig[]

  // Relations
  assignedTasks       Task[]           @relation("TaskAssignee")
  createdTasks        Task[]           @relation("TaskCreator")
  delegatedTasks      Task[]           @relation("TaskDelegator")
  sentMessages        Message[]        @relation("MessageSender")
  channelMemberships  ChannelMember[]
  activityLogs        AgentActivityLog[]
  metricSnapshots     AgentMetricSnapshot[]
  workflowSteps       WorkflowStep[]

  // Operational metadata
  lastActiveAt    DateTime?
  systemPrompt    String?      @db.Text  // Base system prompt for this agent
  capabilities    String[]     // Array of capability tags
  metadata        Json?        // Flexible JSONB for extra config

  createdAt       DateTime     @default(now())
  updatedAt       DateTime     @updatedAt
  deletedAt       DateTime?    // Soft delete

  @@index([parentAgentId])
  @@index([teamId])
  @@index([status])
  @@index([role])
}

enum AgentRole {
  CEO
  CTO
  CMO
  COO
  VP_ENGINEERING
  VP_MARKETING
  VP_OPERATIONS
  ENGINEERING_DIRECTOR
  MARKETING_DIRECTOR
  OPERATIONS_DIRECTOR
  ENGINEERING_MANAGER
  MARKETING_MANAGER
  OPERATIONS_MANAGER
  SENIOR_ENGINEER
  FRONTEND_ENGINEER
  BACKEND_ENGINEER
  SMART_CONTRACT_AUDITOR
  QA_ENGINEER
  DEVOPS_ENGINEER
  JUNIOR_ENGINEER
  CONTENT_WRITER
  COMMUNITY_MANAGER
  MARKETING_SPECIALIST
  SOCIAL_MEDIA_MANAGER
  SEO_SPECIALIST
  DATA_ANALYST
  SECURITY_AUDITOR
  CUSTOM
}

enum HierarchyLevel {
  C_SUITE        // CEO, CTO, CMO, COO
  VP             // VP Engineering, VP Marketing, VP Operations
  DIRECTOR       // Directors
  MANAGER        // Team leads / Managers
  SENIOR_IC      // Senior individual contributors
  IC             // Individual contributors
  JUNIOR_IC      // Junior individual contributors
}

enum AgentStatus {
  ACTIVE       // Currently processing a task
  IDLE         // Online but not busy
  ERROR        // Encountered an error
  OFFLINE      // Not running
  MAINTENANCE  // Under maintenance/reconfiguration
}

// ─── AI Model Configuration ─────────────────────────────────────

model AIModel {
  id           String   @id @default(cuid())
  name         String   // "Claude 4 Opus", "GPT-5", "Gemini 2 Ultra", "Codex"
  provider     String   // "anthropic", "openai", "google", "meta"
  modelId      String   // API model identifier, e.g. "claude-opus-4-20250514"
  capabilities String[] // ["reasoning", "coding", "writing", "vision", "analysis"]
  costPer1kInput  Float // Cost per 1K input tokens
  costPer1kOutput Float // Cost per 1K output tokens
  maxContextWindow Int  // Max tokens
  isAvailable  Boolean  @default(true)
  metadata     Json?

  agentConfigs AgentModelConfig[]
  usageLogs    ModelUsageLog[]

  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
}

model AgentModelConfig {
  id          String   @id @default(cuid())
  agentId     String
  agent       Agent    @relation(fields: [agentId], references: [id], onDelete: Cascade)
  modelId     String
  model       AIModel  @relation(fields: [modelId], references: [id])
  capability  String   // "reasoning", "coding", "writing", "vision", "analysis"
  priority    Int      @default(1)  // If multiple models for same capability, use priority
  isDefault   Boolean  @default(false)
  temperature Float?   @default(0.7)
  maxTokens   Int?
  metadata    Json?    // Extra config (system prompt overrides, etc.)

  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@unique([agentId, modelId, capability])
  @@index([agentId])
}

// ─── API Key Management ─────────────────────────────────────────

model APIKey {
  id          String   @id @default(cuid())
  provider    String   // "anthropic", "openai", "google"
  keyName     String   // Friendly name
  encryptedKey String  // AES-256 encrypted API key
  isActive    Boolean  @default(true)
  usageLimit  Float?   // Monthly spend limit in USD
  currentUsage Float   @default(0)

  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

// ─── Teams / Departments ────────────────────────────────────────

model Team {
  id          String   @id @default(cuid())
  name        String   // "Engineering", "Marketing", "Operations"
  slug        String   @unique
  description String?  @db.Text
  color       String?  // Hex color for UI identification
  icon        String?  // Icon identifier

  agents      Agent[]
  channels    Channel[]

  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

// ─── Tasks & Delegation ─────────────────────────────────────────

model Task {
  id              String      @id @default(cuid())
  title           String
  description     String?     @db.Text
  status          TaskStatus  @default(PENDING)
  priority        TaskPriority @default(MEDIUM)
  type            TaskType    @default(GENERAL)

  // Agent relations
  assigneeId      String?
  assignee        Agent?      @relation("TaskAssignee", fields: [assigneeId], references: [id])
  creatorId       String?
  creator         Agent?      @relation("TaskCreator", fields: [creatorId], references: [id])
  delegatorId     String?
  delegator       Agent?      @relation("TaskDelegator", fields: [delegatorId], references: [id])

  // Hierarchy: tasks can be subtasks
  parentTaskId    String?
  parentTask      Task?       @relation("TaskSubtasks", fields: [parentTaskId], references: [id])
  subtasks        Task[]      @relation("TaskSubtasks")

  // Dependencies
  dependsOn       TaskDependency[] @relation("TaskDependent")
  dependedBy      TaskDependency[] @relation("TaskDependency")

  // Workflow association
  workflowId      String?
  workflow        Workflow?   @relation(fields: [workflowId], references: [id])
  workflowStep    WorkflowStep?

  // Metadata
  dueDate         DateTime?
  startedAt       DateTime?
  completedAt     DateTime?
  estimatedMinutes Int?
  actualMinutes   Int?
  output          String?     @db.Text  // Result/output of the task
  errorMessage    String?     @db.Text
  tags            String[]
  metadata        Json?

  // Originating command
  commandId       String?
  command         Command?    @relation(fields: [commandId], references: [id])

  createdAt       DateTime    @default(now())
  updatedAt       DateTime    @updatedAt

  @@index([assigneeId])
  @@index([status])
  @@index([workflowId])
  @@index([parentTaskId])
}

model TaskDependency {
  id          String @id @default(cuid())
  taskId      String
  task        Task   @relation("TaskDependent", fields: [taskId], references: [id], onDelete: Cascade)
  dependsOnId String
  dependsOn   Task   @relation("TaskDependency", fields: [dependsOnId], references: [id], onDelete: Cascade)

  @@unique([taskId, dependsOnId])
}

enum TaskStatus {
  PENDING
  QUEUED
  IN_PROGRESS
  REVIEW
  COMPLETED
  FAILED
  CANCELLED
  BLOCKED
}

enum TaskPriority {
  CRITICAL
  HIGH
  MEDIUM
  LOW
}

enum TaskType {
  GENERAL
  DEVELOPMENT
  AUDIT
  TESTING
  DEPLOYMENT
  CONTENT_CREATION
  MARKETING_CAMPAIGN
  COMMUNITY_ENGAGEMENT
  RESEARCH
  ANALYSIS
  REVIEW
}

// ─── Commands (Human to CEO Agent) ──────────────────────────────

model Command {
  id          String        @id @default(cuid())
  content     String        @db.Text  // The command text
  status      CommandStatus @default(RECEIVED)
  userId      String
  user        User          @relation(fields: [userId], references: [id])
  response    String?       @db.Text  // CEO agent's response/acknowledgment
  tasks       Task[]        // Tasks spawned from this command
  metadata    Json?

  createdAt   DateTime      @default(now())
  updatedAt   DateTime      @updatedAt

  @@index([userId])
  @@index([status])
}

enum CommandStatus {
  RECEIVED
  PROCESSING
  DELEGATED
  COMPLETED
  FAILED
}

// ─── Communication System ───────────────────────────────────────

model Channel {
  id          String        @id @default(cuid())
  name        String
  slug        String        @unique
  description String?
  type        ChannelType   @default(TEAM)
  teamId      String?
  team        Team?         @relation(fields: [teamId], references: [id])
  isArchived  Boolean       @default(false)

  members     ChannelMember[]
  messages    Message[]

  createdAt   DateTime      @default(now())
  updatedAt   DateTime      @updatedAt

  @@index([teamId])
}

model ChannelMember {
  id          String   @id @default(cuid())
  channelId   String
  channel     Channel  @relation(fields: [channelId], references: [id], onDelete: Cascade)
  agentId     String
  agent       Agent    @relation(fields: [agentId], references: [id], onDelete: Cascade)
  joinedAt    DateTime @default(now())

  @@unique([channelId, agentId])
}

model Message {
  id          String   @id @default(cuid())
  content     String   @db.Text
  channelId   String
  channel     Channel  @relation(fields: [channelId], references: [id], onDelete: Cascade)
  senderId    String
  sender      Agent    @relation("MessageSender", fields: [senderId], references: [id])

  // Thread support
  threadId    String?
  parentMessage Message? @relation("MessageThread", fields: [threadId], references: [id])
  replies     Message[]  @relation("MessageThread")

  messageType MessageType @default(TEXT)
  metadata    Json?       // Attachments, code blocks, etc.

  createdAt   DateTime    @default(now())
  updatedAt   DateTime    @updatedAt

  @@index([channelId])
  @@index([senderId])
  @@index([threadId])
}

enum ChannelType {
  TEAM       // Department-wide channel
  PROJECT    // Project-specific channel
  TOPIC      // Topic-based channel
  DIRECT     // Direct message between agents
  BROADCAST  // System-wide announcements
}

enum MessageType {
  TEXT
  CODE
  SYSTEM       // System-generated messages
  DELEGATION   // Task delegation notification
  STATUS_UPDATE
  ERROR
}

// ─── Workflows (Delegation Chains) ─────────────────────────────

model Workflow {
  id          String         @id @default(cuid())
  name        String
  description String?        @db.Text
  status      WorkflowStatus @default(ACTIVE)
  commandId   String?        // Originating command
  steps       WorkflowStep[]
  tasks       Task[]

  startedAt   DateTime       @default(now())
  completedAt DateTime?
  metadata    Json?

  createdAt   DateTime       @default(now())
  updatedAt   DateTime       @updatedAt
}

model WorkflowStep {
  id           String   @id @default(cuid())
  workflowId   String
  workflow     Workflow  @relation(fields: [workflowId], references: [id], onDelete: Cascade)
  agentId      String
  agent        Agent    @relation(fields: [agentId], references: [id])
  taskId       String?  @unique
  task         Task?    @relation(fields: [taskId], references: [id])

  stepOrder    Int
  action       String   // "delegate", "execute", "review", "approve"
  fromAgentId  String?  // Who delegated to this step's agent
  status       String   @default("pending")
  input        String?  @db.Text
  output       String?  @db.Text

  startedAt    DateTime?
  completedAt  DateTime?

  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  @@index([workflowId])
  @@index([agentId])
}

enum WorkflowStatus {
  ACTIVE
  COMPLETED
  FAILED
  PAUSED
  CANCELLED
}

// ─── Monitoring & Analytics ─────────────────────────────────────

model AgentActivityLog {
  id        String   @id @default(cuid())
  agentId   String
  agent     Agent    @relation(fields: [agentId], references: [id], onDelete: Cascade)
  action    String   // "task_started", "task_completed", "message_sent", "error", "status_change"
  details   String?  @db.Text
  metadata  Json?

  createdAt DateTime @default(now())

  @@index([agentId])
  @@index([createdAt])
  @@index([action])
}

model AgentMetricSnapshot {
  id                String   @id @default(cuid())
  agentId           String
  agent             Agent    @relation(fields: [agentId], references: [id], onDelete: Cascade)
  period            String   // "hourly", "daily", "weekly"

  tasksCompleted    Int      @default(0)
  tasksFailed       Int      @default(0)
  avgResponseTimeMs Int?     // Average response time in milliseconds
  messagesSent      Int      @default(0)
  errorsCount       Int      @default(0)
  tokensUsed        Int      @default(0)
  costUsd           Float    @default(0)

  snapshotAt        DateTime
  createdAt         DateTime @default(now())

  @@index([agentId, snapshotAt])
  @@index([snapshotAt])
}

model ModelUsageLog {
  id            String   @id @default(cuid())
  modelId       String
  model         AIModel  @relation(fields: [modelId], references: [id])
  agentId       String?
  inputTokens   Int
  outputTokens  Int
  costUsd       Float
  latencyMs     Int
  capability    String   // What capability was used
  success       Boolean  @default(true)
  errorMessage  String?

  createdAt     DateTime @default(now())

  @@index([modelId])
  @@index([agentId])
  @@index([createdAt])
}

// ─── Audit Trail ────────────────────────────────────────────────

model AuditLog {
  id          String   @id @default(cuid())
  userId      String?
  user        User?    @relation(fields: [userId], references: [id])
  action      String   // "agent.create", "agent.update", "task.delegate", etc.
  entityType  String   // "Agent", "Task", "Channel", etc.
  entityId    String
  oldValues   Json?    // Previous state
  newValues   Json?    // New state
  ipAddress   String?
  userAgent   String?

  createdAt   DateTime @default(now())

  @@index([entityType, entityId])
  @@index([userId])
  @@index([createdAt])
}
```

---

## 4. API Route Design

### RESTful Route Map

| Method | Route | Description |
|--------|-------|-------------|
| **Agents** | | |
| GET | `/api/agents` | List agents (filterable by status, role, team, hierarchyLevel) |
| POST | `/api/agents` | Create a new agent |
| GET | `/api/agents/[agentId]` | Get single agent with relations |
| PUT | `/api/agents/[agentId]` | Update agent |
| DELETE | `/api/agents/[agentId]` | Soft-delete agent |
| PATCH | `/api/agents/[agentId]/status` | Update agent status (ACTIVE/IDLE/ERROR/OFFLINE) |
| GET | `/api/agents/[agentId]/config` | Get agent model configurations |
| PUT | `/api/agents/[agentId]/config` | Update agent model configurations |
| GET | `/api/agents/[agentId]/metrics` | Get agent performance metrics |
| GET | `/api/agents/[agentId]/logs` | Get agent activity logs (paginated) |
| GET | `/api/agents/[agentId]/children` | Get direct reports (child agents) |
| **Tasks** | | |
| GET | `/api/tasks` | List tasks (filterable by status, priority, assignee, type) |
| POST | `/api/tasks` | Create a new task |
| GET | `/api/tasks/[taskId]` | Get task with subtasks, dependencies |
| PUT | `/api/tasks/[taskId]` | Update task |
| DELETE | `/api/tasks/[taskId]` | Delete task |
| POST | `/api/tasks/[taskId]/delegate` | Trigger delegation (assignee delegates to child agents) |
| **Commands** | | |
| POST | `/api/commands` | Submit a command to the CEO agent |
| GET | `/api/commands` | List past commands (paginated) |
| GET | `/api/commands/[commandId]` | Get command detail with spawned tasks |
| **Communications** | | |
| GET | `/api/communications/channels` | List channels (filterable by type, team) |
| POST | `/api/communications/channels` | Create a new channel |
| GET | `/api/communications/channels/[channelId]` | Get channel with members |
| GET | `/api/communications/channels/[channelId]/messages` | Get messages (cursor-paginated) |
| POST | `/api/communications/channels/[channelId]/messages` | Post a message |
| POST | `/api/communications/direct` | Create/get direct conversation between two agents |
| **Workflows** | | |
| GET | `/api/workflows` | List workflows |
| GET | `/api/workflows/[workflowId]` | Get workflow with steps |
| **Analytics** | | |
| GET | `/api/analytics/overview` | Dashboard summary metrics |
| GET | `/api/analytics/costs` | Cost breakdown (by model, agent, time period) |
| GET | `/api/analytics/performance` | Performance metrics (by agent, team, time) |
| **Models** | | |
| GET | `/api/models` | List available AI models |
| POST | `/api/models` | Register a new AI model |
| PUT | `/api/models/[modelId]` | Update model details |
| **Teams** | | |
| GET | `/api/teams` | List teams |
| GET | `/api/teams/[teamId]` | Get team with agents and channels |
| **Logs** | | |
| GET | `/api/logs` | Audit logs (filterable by entity, action, user, date range) |
| **Real-Time** | | |
| GET | `/api/events/stream` | SSE endpoint for real-time updates |

### Query Parameter Patterns

All list endpoints support:
- `?page=1&limit=20` -- Offset pagination (for tables)
- `?cursor=xxx&limit=20` -- Cursor pagination (for infinite scroll / chat)
- `?sort=createdAt&order=desc` -- Sorting
- `?search=keyword` -- Full-text search where applicable
- Entity-specific filters: `?status=ACTIVE&role=CTO&teamId=xxx`

---

## 5. Page-by-Page Breakdown

### Page 1: Main Mission Control (`/dashboard`)

**Purpose**: Bird's-eye view of the entire AI agent operation.

**Layout**: 2-column grid with widgets, responsive to single column on mobile.

**Components**:
- `<MissionControlGrid>` -- CSS Grid container
- `<AgentStatusOverview>` -- 4 cards showing count of Active, Idle, Error, Offline agents with animated counters
- `<QuickCommandWidget>` -- Text input with send button to issue commands to CEO agent
- `<ActiveTasksWidget>` -- Shows top 5 active tasks with progress indicators
- `<CostTrackerWidget>` -- Recharts area chart showing daily API spend (last 7 days)
- `<RecentCommsWidget>` -- Feed of last 10 messages across all channels
- `<SystemHealthWidget>` -- Health score with red/yellow/green indicator, uptime %, error rate
- `<HierarchyMiniWidget>` -- Simplified org chart thumbnail (clickable to full view)

**Data Fetching**: Server Component fetches overview data via `lib/data/analytics.ts`. Real-time updates via SSE hook for agent status changes.

---

### Page 2: Hierarchy View (`/hierarchy`)

**Purpose**: Interactive organizational chart showing all agents and their reporting lines.

**Components**:
- `<OrgChart>` -- React Flow canvas with custom layout (dagre/ELK algorithm for automatic tree layout)
- `<OrgChartNode>` -- Custom React Flow node: shows agent avatar, name, role, status badge, and a colored border matching team color
- `<OrgChartEdge>` -- Custom edge with animated dashes when data is flowing between agents
- `<OrgChartControls>` -- Zoom in/out, fit to screen, filter by team/status/level, search agent by name
- `<OrgChartMinimap>` -- React Flow MiniMap for navigation in large hierarchies

**Interactions**:
- Click a node to open agent detail slide-over panel
- Drag to rearrange (save new parent assignment)
- Right-click context menu: view agent, assign task, change status
- Filter controls to highlight specific teams or status groups

---

### Page 3: Agent Registry (`/agents`)

**Purpose**: Comprehensive table/grid of all agents with filtering and sorting.

**Components**:
- `<PageHeader>` with "Create Agent" button
- Toggle between `<AgentTable>` (shadcn DataTable) and `<AgentCardGrid>` (card layout)
- `<AgentCard>` -- Card with avatar, name, role, status badge, mini metrics
- `<AgentStatusBadge>` -- Color-coded badge (green=active, yellow=idle, red=error, gray=offline)
- Filters: status dropdown, role dropdown, team dropdown, search input

---

### Page 4: Individual Agent Page (`/agents/[agentId]`)

**Purpose**: Detailed view of a single agent -- stats, configuration, tasks, and logs.

**Layout**: Tabbed interface.

**Components**:
- `<AgentDetailHeader>` -- Large avatar, name, role, team, status, parent agent link, "Edit" button
- **Overview Tab**: KPI cards (Tasks completed, Avg response time, Error rate, Messages sent, Cost today, Uptime) + Activity feed + Sub-agents list
- **Configuration Tab**: Model assignments per capability, system prompt editor, capability tags
- **Tasks Tab**: Filtered task table for this agent
- **Logs Tab**: Filtered log viewer for this agent

---

### Page 5: Communication Hub (`/communications`)

**Purpose**: Overview of all communication channels.

**Layout**: Two-panel: channel list on the left, selected channel messages on the right.

**Components**:
- `<ChannelList>` -- Sidebar list grouped by type (Team, Project, Direct), with unread indicators
- `<ChatMessageList>` -- Virtualized scrollable message list
- `<ChatMessage>` -- Message bubble with sender avatar, name, timestamp, content
- `<ChatInputForm>` -- Rich text input for manual intervention messages
- `<ChatThread>` -- Slide-over panel for threaded replies
- `<CommunicationSearch>` -- Global search across all messages

---

### Page 6: Task Board (`/tasks`)

**Purpose**: Kanban board and list view for all tasks.

**Components**:
- View toggle: Kanban vs List
- **Kanban**: `<TaskBoard>` with `<TaskColumn>` per status, drag-and-drop via dnd-kit
- **List**: `<TaskListView>` DataTable with sortable columns
- `<TaskCard>` -- Title, priority badge, assignee avatar, due date, subtask count
- `<TaskFilters>` -- Priority, assignee, type, date range
- `<TaskDetailPanel>` -- Slide-over showing full task details, delegation chain, subtasks

---

### Page 7: Workflow Visualizer (`/workflows`)

**Purpose**: Visualize delegation chains -- how a command flows from CEO down through the hierarchy.

**Components**:
- `<WorkflowList>` -- Table of workflows with status, originating command, step count
- `<WorkflowGraph>` -- React Flow visualization: nodes are agents, edges are delegation actions
- `<WorkflowTimeline>` -- Vertical timeline of each step with timestamps and durations
- `<WorkflowNode>` / `<WorkflowEdge>` -- Custom components with status-based coloring

---

### Page 8: Analytics Dashboard (`/analytics`)

**Sub-pages**:
- **Overview**: KPI cards + Tasks per day chart + Agent leaderboard + 24/7 activity heatmap
- **Costs** (`/analytics/costs`): Cost per model per day (stacked bar), per-agent cost table, budget alerts
- **Performance** (`/analytics/performance`): Response time percentiles, task duration distribution, error rate trend, throughput

---

### Page 9: Model Configuration (`/models`)

**Components**:
- `<ModelRegistryTable>` -- Model name, Provider, Capabilities, Cost per 1K tokens, Status
- Add/Edit model modal
- `<ModelUsageChart>` -- Pie chart of usage distribution
- `<ModelAssignmentForm>` -- Bulk assign a model to multiple agents

---

### Page 10: Command Center (`/command`)

**Components**:
- Large command input area (textarea with markdown support)
- Command history list with status badges
- Click a command to see its delegation tree and spawned tasks
- Real-time status updates as the command is processed

---

### Page 11: Team Views (`/teams/[teamId]`)

**Components**:
- Team header with name, description, member count
- Mini org chart of team members
- Team task board (filtered)
- Team channels list
- Team aggregated metrics

---

### Page 12: Logs & Audit Trail (`/logs`)

**Components**:
- `<LogViewer>` -- Virtualized, filterable log table
- Filters: entity type, action, user, agent, date range
- Expandable rows showing before/after diff
- CSV export

---

### Page 13: Settings (`/settings`)

**Sub-pages**:
- **General**: Dashboard name, theme, notification preferences
- **API Keys** (`/settings/api-keys`): Encrypted key management, usage tracking
- **Profile** (`/settings/profile`): User profile editing

---

## 6. Real-Time Communication Architecture

```
[Browser Client]
    |
    |--- SSE Connection ---> [GET /api/events/stream] ---> [Redis Subscriber]
    |
    |--- WebSocket -------> [ws-server:3001] ---> [Redis Pub/Sub] ---> [All ws-server instances]
    |
    |--- HTTP REST -------> [Next.js API Routes] ---> [PostgreSQL]
                                  |
                                  v
                            [Redis Publisher] ---> [All SSE / WS subscribers]
```

### SSE (Server-Sent Events) - Server to Client Push

Event types streamed via `/api/events/stream`:
- `agent:status` -- Agent status changes
- `task:update` -- Task status transitions
- `workflow:step` -- Workflow step completions
- `metrics:snapshot` -- Periodic metric updates (every 30 seconds)
- `command:progress` -- Command processing progress
- `system:alert` -- System-wide alerts

### WebSocket - Bidirectional Chat

Standalone WebSocket server (`ws-server/`) runs alongside Next.js:

```typescript
interface WSMessage {
  type: 'chat:message' | 'chat:typing' | 'chat:read' | 'command:submit';
  payload: {
    channelId?: string;
    content?: string;
    senderId?: string;
    threadId?: string;
  };
  timestamp: string;
  messageId: string;
}
```

### Redis Pub/Sub Channels
- `events:agents` -- Agent status change events
- `events:tasks` -- Task update events
- `events:workflows` -- Workflow progression events
- `events:chat:{channelId}` -- Chat messages per channel
- `events:system` -- System-wide events

---

## 7. Agent Model Configuration System

### Design

Each agent can use **different AI models for different capabilities**:

```
Agent (Smart Contract Auditor)
  ├── ModelConfig: Claude Opus    -> capability: "reasoning"    (priority: 1)
  ├── ModelConfig: Codex          -> capability: "coding"       (priority: 1)
  └── ModelConfig: GPT-5          -> capability: "writing"      (priority: 1)
```

### Capability Taxonomy

| Capability | Description | Example Use |
|---|---|---|
| `reasoning` | Complex analysis, decision-making | Task analysis, delegation decisions |
| `coding` | Code generation, review, debugging | Smart contracts, code reviews |
| `writing` | Content creation, documentation | Blog posts, reports, docs |
| `analysis` | Data analysis, pattern recognition | Metrics analysis, security scanning |
| `vision` | Image/screenshot analysis | UI review, diagram interpretation |
| `conversation` | Chat, communication | Inter-agent communication |
| `planning` | Strategic planning, task decomposition | Breaking commands into subtasks |

### Role-Based Default Configurations

```typescript
export const ROLE_DEFAULT_CONFIGS: Record<AgentRole, DefaultModelConfig[]> = {
  CEO: [
    { capability: 'reasoning', modelPreference: 'claude-opus' },
    { capability: 'planning', modelPreference: 'claude-opus' },
    { capability: 'conversation', modelPreference: 'claude-sonnet' },
  ],
  SMART_CONTRACT_AUDITOR: [
    { capability: 'reasoning', modelPreference: 'claude-opus' },
    { capability: 'coding', modelPreference: 'codex' },
    { capability: 'analysis', modelPreference: 'claude-opus' },
    { capability: 'writing', modelPreference: 'gpt-5' },
  ],
  FRONTEND_ENGINEER: [
    { capability: 'coding', modelPreference: 'claude-sonnet' },
    { capability: 'reasoning', modelPreference: 'claude-sonnet' },
  ],
  CONTENT_WRITER: [
    { capability: 'writing', modelPreference: 'claude-opus' },
    { capability: 'reasoning', modelPreference: 'gpt-5' },
  ],
  // ... etc for all roles
};
```

---

## 8. Brand Theme Implementation

### globals.css

```css
@import "tailwindcss";
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap');

@theme {
  --font-sans: 'Plus Jakarta Sans', system-ui, sans-serif;

  --color-violet: #703AE6;
  --color-rose: #FF007A;
  --color-imperial-red: #FC5457;
  --color-electric-blue: #32EEE2;

  --color-background: #0a0a0f;
  --color-foreground: #fafafa;
  --color-card: #13131a;
  --color-card-foreground: #fafafa;
  --color-border: #1e1e2e;
  --color-muted: #1a1a2e;
  --color-muted-foreground: #a0a0b0;
  --color-primary: #703AE6;
  --color-primary-foreground: #ffffff;
  --color-accent: #FF007A;
  --color-accent-foreground: #ffffff;
  --color-destructive: #FC5457;

  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-xl: 20px;

  --shadow-card: 0px 7px 15px rgba(0,0,0,0.08), 0px 28px 28px rgba(0,0,0,0.07);
}
```

### Agent Status Color System

| Status | Color | Tailwind Class |
|---|---|---|
| Active | Electric Blue (#32EEE2) | `bg-electric-blue/20 text-electric-blue` |
| Idle | Amber | `bg-amber-500/20 text-amber-400` |
| Error | Imperial Red (#FC5457) | `bg-imperial-red/20 text-imperial-red` |
| Offline | Gray | `bg-gray-500/20 text-gray-400` |
| Maintenance | Violet (#703AE6) | `bg-violet/20 text-violet` |

### Design Patterns
- **Cards**: Dark bg (`bg-card`), subtle border, 12px radius, brand shadow
- **Gradient**: `linear-gradient(135deg, #FC5457 10%, #703AE6 80%)` for CTAs, active states
- **Buttons**: Primary uses gradient or violet; destructive uses imperial red
- **Scrollbars**: Thin styled scrollbars (6px width)

---

## 9. Implementation Phases

### Phase 0: Project Bootstrap (Days 1-2)

**Goal**: Runnable skeleton with dev tooling.

1. `npx create-next-app@latest vanna_ai_dashboard --typescript --tailwind --eslint --app --src-dir`
2. Configure Tailwind v4 with Vanna brand tokens in `globals.css`
3. Install and configure: Prisma, shadcn/ui, Zustand, TanStack Query, React Flow, Recharts, Zod
4. Set up `docker-compose.yml` with PostgreSQL 16 and Redis 7
5. Configure Auth.js v5 with Prisma adapter and credentials provider
6. Set up ESLint, Prettier, Vitest configs
7. Create the Prisma schema and run initial migration
8. Write seed script with default hierarchy (CEO -> CTO/CMO/COO -> VPs -> Directors -> Managers -> ICs) and sample AI models

**Deliverable**: Running app at `localhost:3000` with auth, database, and seed data.

---

### Phase 1: Core Layout & Navigation (Days 3-5)

**Goal**: Dashboard shell with routing and navigation.

1. Install shadcn/ui Sidebar, Button, Avatar, Badge, Dropdown Menu, Separator, Scroll Area, Skeleton, Tooltip, Command components
2. Build `<AppSidebar>` with navigation items:
   - Mission Control, Hierarchy, Agents, Communications, Tasks, Workflows, Analytics, Models, Teams, Logs, Command, Settings
   - Collapsible groups, active route highlighting
3. Build `<TopBar>` with: breadcrumbs, global search (Command palette trigger), notification bell, user avatar dropdown
4. Build `<CommandPalette>` (Cmd+K) using shadcn Command component
5. Create dashboard layout at `src/app/(dashboard)/layout.tsx`
6. Create auth layout and login/register pages with Vanna branding
7. Implement middleware for route protection

**Deliverable**: Navigable app shell with auth, sidebar, topbar, and placeholder pages.

---

### Phase 2: Agent Management (Days 6-10)

**Goal**: Full CRUD for agents with hierarchy.

1. Build API routes: CRUD + status + config
2. Build data access layer with Prisma queries
3. Build Zod validation schemas
4. Build Agent Registry page (table + card grid views)
5. Build Agent Create page (multi-step form)
6. Build Individual Agent Page (tabbed: overview, config, tasks, logs)
7. Build Model Config component for capability-based model assignment
8. Build TanStack Query hooks

**Deliverable**: Complete agent CRUD, registry, detail pages, model configuration.

---

### Phase 3: Hierarchy Visualization (Days 11-13)

**Goal**: Interactive org chart.

1. Recursive hierarchy data query
2. Transform agent tree into React Flow nodes and edges
3. Build org chart with dagre layout for automatic tree positioning
4. Custom nodes (avatar, name, role, status, team color) + animated edges
5. Controls: zoom, fit, filter, search
6. Click-to-navigate, drag-to-reassign parent

**Deliverable**: Full interactive org chart at `/hierarchy`.

---

### Phase 4: Task System (Days 14-18)

**Goal**: Task CRUD, Kanban board, delegation.

1. Task CRUD API + delegation endpoint
2. Kanban board with dnd-kit drag-and-drop
3. List view alternative
4. Task detail slide-over with delegation chain
5. Task creation form
6. Delegation engine (parent -> child task creation based on role matching)

**Deliverable**: Full task management with Kanban, list, detail, and delegation.

---

### Phase 5: Communication System (Days 19-24)

**Goal**: Inter-agent chat with channels and threads.

1. Channel + Message API (cursor-paginated)
2. Standalone WebSocket server
3. Redis Pub/Sub for cross-instance broadcasting
4. Communication Hub (channel list + chat area)
5. Chat rooms with thread support
6. Manual intervention chat input
7. Full-text message search
8. Default channels from seed (#general, #announcements, #errors, per-team)

**Deliverable**: Full chat system with channels, threads, real-time messaging.

---

### Phase 6: Real-Time Infrastructure (Days 25-28)

**Goal**: SSE for live dashboard updates.

1. SSE endpoint with Redis subscription
2. Client-side event stream hook with auto-reconnect
3. Notification bell + Zustand notification store
4. Wire all pages for live updates (agent status, tasks, workflows)
5. Agent heartbeat system (absence triggers OFFLINE)

**Deliverable**: All pages receive real-time updates without polling.

---

### Phase 7: Workflows & Command System (Days 29-33)

**Goal**: Command input, automatic delegation, workflow visualization.

1. Command Center page with large input + history
2. Command API (routes to CEO agent)
3. Delegation engine: CEO -> C-suite -> VPs -> Directors -> Managers -> ICs
4. Workflow Visualizer (React Flow delegation graph + timeline)
5. Custom workflow nodes and edges

**Deliverable**: End-to-end command flow from human input through delegation chain.

---

### Phase 8: Analytics & Monitoring (Days 34-38)

**Goal**: Comprehensive analytics dashboards.

1. Analytics aggregation queries
2. Overview: KPI cards, tasks per day chart, agent leaderboard, activity heatmap
3. Cost analytics: per-model/agent breakdown, budgets
4. Performance: response time percentiles, task duration, error rate, throughput
5. Metric snapshot background job (hourly/daily)
6. Team dashboards with aggregated metrics

**Deliverable**: Full analytics suite with cost and performance tracking.

---

### Phase 9: Logs, Settings & Polish (Days 39-43)

**Goal**: Audit trail, settings, and final polish.

1. Log viewer with filters, before/after diffs, CSV export
2. Settings pages (general, API keys with encrypted storage, profile)
3. Loading skeletons, error boundaries, empty states, toast notifications
4. Responsive design pass (mobile sidebar, responsive grids)
5. Accessibility pass (ARIA labels, focus management, contrast)

**Deliverable**: Production-ready dashboard with polish.

---

### Phase 10: Testing & Deployment (Days 44-48)

1. Vitest unit/integration tests
2. Playwright E2E tests (critical flows)
3. Docker production build (Next.js + WS Server + PostgreSQL + Redis)
4. Performance optimization (dynamic imports for React Flow, Recharts, image optimization)
5. CI/CD pipeline configuration

**Deliverable**: Tested, deployable application.

---

## 10. Verification Plan

| # | Verification | How to Test |
|---|-------------|-------------|
| 1 | Dev server runs | `pnpm dev` starts at localhost:3000 |
| 2 | Database works | Docker Compose up, Prisma migrate, seed loads |
| 3 | Auth works | Login/register flow completes |
| 4 | Navigation works | All 17 routes accessible, sidebar highlights active |
| 5 | Agent CRUD | Create agent, view in registry, edit config, see in hierarchy |
| 6 | Task management | Create task, drag on Kanban, delegate, see in workflow |
| 7 | Real-time chat | Send message, see in real-time on another tab |
| 8 | Analytics render | Charts display with seed/sample data |
| 9 | Command flow | Submit command, see delegation chain in workflow visualizer |
| 10 | Live updates | Change agent status via API, see badge update live on dashboard |
| 11 | Model config | Assign multiple models to one agent for different capabilities |
| 12 | Cost tracking | Model usage logs generate, cost charts display |

---

## 11. Critical Files to Create First

1. `prisma/schema.prisma` -- Foundation for all data
2. `src/app/globals.css` -- Brand design system
3. `src/app/(dashboard)/layout.tsx` -- Dashboard shell
4. `src/config/roles.ts` -- Org hierarchy definitions
5. `src/config/models.ts` -- AI model definitions
6. `src/lib/db.ts` -- Prisma client singleton
7. `docker-compose.yml` -- Dev infrastructure

---

*Plan created: March 17, 2026*
*Project: Vanna Protocol Mission Control Dashboard*
*Brand: Vanna Finance Brand Guidelines v1.0*
