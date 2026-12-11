# ShopFlow Architecture

## High-Level Architecture

ShopFlow is a client-rendered Progressive Web Application (PWA) built with React, TypeScript, and Vite, backed by Supabase (PostgreSQL, Auth, and Row Level Security) and deployed on Cloudflare Pages.

## Frontend Structure

- **Feature-First Organization:** Domain logic, services, schemas, hooks, and components for each business capability live under `src/features/<feature>/`.
- **Routing:** Managed by React Router in `src/app/router.tsx`. Authenticated routes are wrapped in a `ProtectedRoute` guard.
- **State & Caching:** Server state is managed via TanStack Query (`src/app/providers/QueryProvider.tsx`). Form state is managed with React Hook Form + Zod.
- **PWA:** Configured via `vite-plugin-pwa` in `vite.config.ts` for offline-ready assets and installability.

## Supabase Integration

- A single Supabase client instance is initialized in `src/lib/supabase/client.ts` using `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
- Database types are isolated in `src/types/database.types.ts`.
- All Supabase queries and mutations must reside in feature-specific `*.service.ts` files—never directly inside UI components.
- The Supabase `service_role` key must never be used in frontend code.

## Authentication Flow

1. Users sign up or log in via Supabase Auth (`/register`, `/login`).
2. Each user account maps to one business workspace in the MVP.
3. `ProtectedRoute` checks the active Supabase session before rendering authenticated routes (`/dashboard`, `/products`, `/inventory`, `/sales`, `/purchases`, `/suppliers`, `/expenses`, `/reports`, `/settings`).

## Business-Level Data Isolation

- Strict multi-tenant isolation is enforced at the database layer using **PostgreSQL Row Level Security (RLS)**.
- Every business-owned table includes a `business_id` column.
- RLS policies verify that `auth.uid()` belongs to the authorized `business_id` before allowing `SELECT`, `INSERT`, `UPDATE`, or `DELETE`.
