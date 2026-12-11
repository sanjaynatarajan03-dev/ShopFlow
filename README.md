# ShopFlow

ShopFlow is an adaptive retail-management Progressive Web Application (PWA) designed for independent small businesses in India (Grocery / Provision stores, Stationery stores, and Clothing and Accessories stores).

## Technology Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, shadcn/ui, React Router
- **PWA:** `vite-plugin-pwa`
- **Backend & Auth:** Supabase (PostgreSQL, Supabase Auth, Row Level Security)
- **Forms & Validation:** React Hook Form, Zod
- **Data & UI:** TanStack Query, TanStack Table, Recharts, Lucide React, `date-fns`
- **Hosting:** Cloudflare Pages

## Prerequisites

- Node.js (v20+ recommended)
- npm (v10+ recommended)
- Git
- A Supabase project (for backend/auth when ready)

## Setup Instructions

1. Clone the repository:

   ```bash
   git clone <repository-url>
   cd shopflow
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Configure environment variables:

   ```bash
   cp .env.example .env
   ```

   Fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env`.

4. Start the development server:
   ```bash
   npm run dev
   ```

## Environment Variables

| Variable                 | Description                   | Required |
| ------------------------ | ----------------------------- | -------- |
| `VITE_SUPABASE_URL`      | Supabase project URL          | Yes      |
| `VITE_SUPABASE_ANON_KEY` | Supabase public anonymous key | Yes      |

> **Security Note:** Never expose `SUPABASE_SERVICE_ROLE_KEY` in frontend code or `.env` files shipped to the browser.

## Development Commands

| Command                | Description                                    |
| ---------------------- | ---------------------------------------------- |
| `npm run dev`          | Start Vite development server                  |
| `npm run build`        | Type-check and build for production            |
| `npm run preview`      | Preview production build locally               |
| `npm run typecheck`    | Run TypeScript compiler check (`tsc --noEmit`) |
| `npm run lint`         | Run ESLint across the project                  |
| `npm run format`       | Format files with Prettier                     |
| `npm run format:check` | Check formatting without modifying files       |
