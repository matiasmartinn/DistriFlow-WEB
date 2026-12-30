# DistriFlow WEB

DistriFlow WEB is the React frontend for DistriFlow, a multi-tenant order-taking system for small distributors and their sales representatives.

## Agent workflow

Read the [project decisions](.agent-workflow/project.md) and [shared workflow](.agent-workflow/workflow.md). This repository keeps `AGENTS.md` local. In a fresh clone, create that file with the two links below before running workflow validation. Keep any existing local instructions.

```md
Read [project decisions](.agent-workflow/project.md) and the [shared workflow](.agent-workflow/workflow.md) before starting.
```

For GitHub access and shared issues, follow the [issue tracker guide](docs/agents/issue-tracker.md).
The local `git df-gh` alias is specific to each clone. See also the [triage labels](docs/agents/triage-labels.md)
and [domain terminology](docs/agents/domain.md).

## Objective

Provide the operational UI for onboarding, login, user administration, customers, products, stock, price lists, distributor configuration and orders integrated with the DistriFlow API.

## Main Features

- Distributor onboarding and login.
- JWT session persistence and protected routes.
- Role-based navigation for `Administrator` and `SalesRep`.
- User management for administrators.
- Customer, product, stock and price list screens.
- Order listing, detail, creation, draft editing, confirmation and cancellation.
- Integration with the API stock policy through backend validation.

## Architecture

The frontend is organized by features and follows the project flow:

```text
route -> page -> container -> hook -> service -> apiClient -> API
```

Containers compose presentation components. Server state is handled with React Query. Cross-cutting session state is stored with Zustand. API calls are centralized through the Axios client in `src/app/api`.

## Tech Stack

- React 19
- Vite 8
- TypeScript
- React Router 7
- TanStack React Query 5
- Axios
- Zustand
- React Hook Form
- Zod
- ESLint
- pnpm

## Repository Structure

```text
src/
  app/          # API client, providers, router and layouts
  features/     # auth, customers, dashboard, orders, price-lists, products, settings, stock, users
  shared/       # shared components, layout, models and utilities
  store/        # global session store
public/
```

## Requirements

- Node.js compatible with the version required by Vite 8
- pnpm
- Running DistriFlow API

## Local Configuration

Create a local `.env` using `.env.example` as reference.

Required variable:

- `VITE_API_BASE_URL`: base URL for the API, for example `http://localhost:5106/api`.

## Commands

Install dependencies:

```bash
pnpm install --frozen-lockfile
```

Run locally:

```bash
pnpm dev
```

Lint:

```bash
pnpm lint
```

Build:

```bash
pnpm build
```

Full local check (lint, controlled regressions and production build):

```bash
pnpm check
pnpm audit --audit-level high
```

CI runs the same checks on pushes and pull requests. Backend integration suites live in the API repository. WEB also provides
`pnpm test:realtime` for [SignalR integration against an isolated API](docs/agents/realtime.md). Browser checks are separate from these controlled regressions.
See [local validation](docs/validation/local-validation.md) and the
[development guide](docs/agents/frontend-development-guide.md).

Stock exposes current inventory and administrative entry/adjustment actions. The movement-history
screen is outside the current MVP. The dashboard uses `GET /Orders/dashboard` for role-scoped metrics and recent orders.

Preview production build:

```bash
pnpm preview
```

## Related Repository

The backend lives in the separate `DistriFlow-API` repository. This frontend expects the API URL in `VITE_API_BASE_URL`.
