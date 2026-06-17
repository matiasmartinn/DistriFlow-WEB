# DistriFlow WEB

DistriFlow WEB is the React frontend for DistriFlow, a multi-tenant order-taking system for small distributors and their sales representatives.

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
route -> page -> container -> component -> hook -> service -> apiClient -> API
```

Server state is handled with React Query. Cross-cutting session state is stored with Zustand. API calls are centralized through the Axios client in `src/app/api`.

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
  features/     # auth, customers, orders, price-lists, products, settings, stock, users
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
pnpm install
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

Preview production build:

```bash
pnpm preview
```

## Related Repository

The backend lives in the separate `DistriFlow-API` repository. This frontend expects the API URL in `VITE_API_BASE_URL`.
