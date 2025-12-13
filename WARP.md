# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Repo overview
This repository is a small React + TypeScript UI prototype for the “AERA_OS” concept (Marketplace + OS dashboard). Most functionality is mocked/static: agent catalog, task logs, and dashboard stats live in `constants.ts`.

Key entry points:
- `index.tsx`: React root render.
- `App.tsx`: simple in-app “router” implemented via local `useState`.
- `index.html`: includes Tailwind via CDN and defines the Tailwind theme + an `importmap` for dependencies.

## Current state / important gotchas
- The repo does **not** include a `package.json`, lockfile, Vite config, Tailwind config, or any test/lint tooling. The `README.md` references `npm install` / `npm start`, but those commands will fail until tooling is added.
- `App.tsx` imports `./components/UserDashboard`, but the file on disk is `components/UserDashbaord.tsx` (typo). Any TypeScript build will fail until the import/path mismatch is fixed.
- `index.html` does not include a `<script type="module" ...>` to load `index.tsx`, so opening `index.html` directly in a browser will not mount the React app as-is.

## Common commands
### Frontend (current state)
There is still no frontend build system checked in at repo root (no `package.json`). `README.md` mentions `npm install` / `npm start`, but those will not work until a frontend toolchain is added.

### Backend (`backend/`) — Layer 0/1 identity service
From `backend/`:
- Install deps:
  - `npm install`
- Run locally (dev, with reload):
  - `npm run dev`
- Build + run:
  - `npm run build`
  - `npm start`
- Database (SQLite via Prisma):
  - `npm run db:generate`
  - `npm run db:migrate`
  - `npm run db:seed` (seeds sample `AgentCatalog` rows)
  - `npm run db:studio`

Environment:
- Copy `backend/.env.example` to `backend/.env` and fill in secrets + OAuth credentials.

## High-level architecture
### Backend (Layer 0/1/2) architecture (`backend/`)
- `backend/src/index.ts`: process entrypoint; loads env config and starts the server.
- `backend/src/server.ts`: Fastify server composition (CORS, error handler, route registration).
- `backend/prisma/schema.prisma`: core tables:
  - Layer 1: `User`, `Session`, `MagicLink`
  - Layer 2: `AgentCatalog` (global marketplace listings), `InstalledAgent` (per-user installs)

Layer 1 identity notes (important):
- `User.id` (UUID) is the only canonical identity used across the system.
- OAuth provider identifiers (`authProvider`, `providerUserId`) are mapping fields only; they must never be treated as the primary identity.
- Organizations are intentionally not modeled yet (single-user first).

Layer 2 ownership + invariants (important):
- Ownership is explicit via `InstalledAgent.userId` (a user can only see/install their own `InstalledAgent` rows).
- Installing an agent only ever creates an `InstalledAgent` row with `status=installed` at this layer.
- `installedAt` is server-controlled (DB default) and treated as immutable.
- Never hard-delete `AgentCatalog` rows in a way that would delete `InstalledAgent` rows; the Prisma relation is `onDelete: Restrict` to prevent cascading install deletion.

Layer 3 (AgentDefinition) invariants:
- AgentDefinition is a declarative contract only (goal/triggers/tools/constraints/output schema). No execution, no scheduling, no OAuth prompts.
- Only `DEVELOPER` role can create/update definitions.
- If `AgentCatalog.creatorId` is set, only that creator may create/update definitions.

Layer 3 endpoints (backend):
- Read-only (safe): `GET /v1/agents/:id/definition` (optional `?version=x.y.z`)
- Create (developer-only): `POST /v1/agents/:id/definition`
- Update version (developer-only): `PUT /v1/agents/:id/definition/:version`

Layer 4 (Integrations & Permissions):
- Data model separation is intentional:
  - `UserIntegration` = user approved a provider + scopes (stores encrypted tokens)
  - `AgentIntegrationGrant` = a specific installed agent is allowed to use a provider with a specific subset of scopes
- Tool labels (Layer 3) are mapped to provider keys + scopes via `backend/src/integrations/registry.ts`.
- Connecting an integration performs only OAuth handshake + token storage; no “real work” API calls.

Layer 4 endpoints (backend):
- Integration registry: `GET /v1/integrations`
- Start connect (OAuth): `POST /v1/integrations/:provider/connect` (auth required; optionally pass `{ installed_agent_id }` for least-privilege scopes)
- OAuth callback: `GET /v1/integrations/:provider/callback`
- List connected integrations: `GET /v1/me/integrations` (auth required)
- Integration status for installed agent: `GET /v1/me/agents/:installedAgentId/integrations` (auth required)

Layer 5 (Execution Engine v1) invariants:
- Manual execution only. No schedules, no loops, no background jobs.
- Active definition is resolved at execution time (v1 = latest by `createdAt`) and locked into `AgentExecution.agentDefinitionId`.
- Hard-fail if any required integration is missing, revoked, or has scope mismatch.
- Everything is recorded in `AgentExecution`.
- Runtime is currently a deterministic mock runner (no external API calls, no LLM calls).

Layer 5 endpoints (backend):
- Execute (manual): `POST /v1/agents/:installedAgentId/execute` (auth + ownership required)
- Execution history: `GET /v1/me/executions` (auth required)
- Execution detail: `GET /v1/executions/:id` (auth + ownership required)

Layer 6 (State/Memory v1) invariants:
- Memory is scoped to a single `InstalledAgent`.
- Memory is read at execution start as a snapshot.
- Memory writes are only persisted at execution completion.
- All memory writes are auditable via `ExecutionMemoryWrite` linked to `AgentExecution`.
- Runner must not write to DB directly; it returns `memoryWrites` for the OS to persist.

Layer 6 endpoints (backend):
- Current agent memory: `GET /v1/me/agents/:installedAgentId/memory` (auth + ownership)
- Execution memory writes: `GET /v1/executions/:id/memory-writes` (auth + ownership)
- `backend/src/routes/auth/*`: authentication entry points (Google/GitHub OAuth + email magic links).
- `backend/src/routes/agents.ts`: marketplace list/detail and installation endpoint.
- `backend/src/routes/me.ts`: identity + role selection + `GET /v1/me/agents`.
- `backend/src/middleware/requireAuth.ts`: validates access tokens and attaches `request.auth`.
- `backend/src/middleware/requireRole.ts`: role-based guard for future endpoints.

### Frontend view routing (`App.tsx`)
`App.tsx` manages the full app state with two pieces of state:
- `currentView: ViewState` (`'LANDING' | 'AUTH' | 'DASHBOARD_USER' | 'DASHBOARD_DEV'`)
- `userRole: UserRole` (`'USER' | 'DEVELOPER' | null`)

It conditionally renders one of:
- `components/LandingPage.tsx` (marketing / product story)
- `components/AuthView.tsx` (mock auth flow that selects a role)
- `components/UserDashbaord.tsx` (user-facing marketplace + control center)
- `components/DeveloperDashboard.tsx` (developer-facing creator hub + analytics)

### Shared data model (`types.ts`, `constants.ts`)
- `types.ts` defines core UI-facing types:
  - `Agent` (catalog cards, install flow)
  - `TaskLog` (terminal-style log lines)
  - `StatItem`
- `constants.ts` provides mock data used across views:
  - `AGENTS`: Marketplace catalog.
  - `MOCK_TASKS`: Used by `LiveTerminal` to render “system logs”.
  - `DEV_STATS`: Summary stats on the developer analytics screen.

### Marketplace + OS UI (user flow)
- `components/UserDashbaord.tsx`
  - Tabbed UI: `'MARKETPLACE'` vs `'OS'`.
  - “Install” flow is an onboarding modal controlled by `selectedAgent` and `onboardingStep`.
  - Maintains `myAgents` locally to simulate deployed workers.
- `components/AgentCard.tsx`: card used in the marketplace grid.
- `components/LiveTerminal.tsx`: terminal-like log window; auto-scrolls to newest log.

### Landing/marketing experience
- `components/LandingPage.tsx`
  - Full-screen scroll-snap sections (Hero, Marketplace preview, OS preview, CTA).
  - Uses `Section` + `Background` for consistent neon/CRT styling.

### Styling / theme
- Styling is expressed primarily through Tailwind utility classes.
- `index.html` includes Tailwind via CDN and defines the custom `aera.*` theme colors and `fontFamily` entries used by class names like `text-aera-green`.
- CRT/scanline/noise effects are implemented via CSS in `index.html` and used by `components/Background.tsx`.

## Where to look first when making changes
- App flow changes: `App.tsx`.
- Data shown in UI: `constants.ts` and `types.ts`.
- Major screen layouts:
  - Landing: `components/LandingPage.tsx`
  - Auth: `components/AuthView.tsx`
  - User: `components/UserDashbaord.tsx`
  - Developer: `components/DeveloperDashboard.tsx`
