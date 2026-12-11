# ShopFlow Development Guidelines

## Naming Conventions

| Artifact              | Convention                            | Example                 |
| --------------------- | ------------------------------------- | ----------------------- |
| React components      | `PascalCase`                          | `ProductCard.tsx`       |
| Pages                 | `PascalCase`                          | `ProductsPage.tsx`      |
| Hooks                 | `camelCase` with `use` prefix         | `useProducts.ts`        |
| Services              | `camelCase` with `.service.ts` suffix | `products.service.ts`   |
| Schemas               | `camelCase` with `.schema.ts` suffix  | `product.schema.ts`     |
| Utility functions     | `camelCase`                           | `formatCurrency.ts`     |
| Types & interfaces    | `PascalCase`                          | `Product`, `SalesOrder` |
| Constants             | `UPPER_SNAKE_CASE`                    | `DEFAULT_CURRENCY`      |
| Feature directories   | `lowercase kebab-case`                | `product-management`    |
| Environment variables | `UPPER_SNAKE_CASE`                    | `VITE_SUPABASE_URL`     |

### Database Conventions

- Table names: `lowercase snake_case`
- Column names: `snake_case`
- Timestamps: `created_at` and `updated_at` on all tables
- Business ownership: `business_id` foreign key on all business-owned tables

## Formatting & Code Quality

- **TypeScript:** `strict: true`
- **ESLint:** Enforces React Hooks rules and disallows `any` (`@typescript-eslint/no-explicit-any: error`)
- **Prettier:** Configured in `.prettierrc` with `prettier-plugin-tailwindcss` for automatic Tailwind class sorting
- **EditorConfig:** Configured in `.editorconfig` (2 spaces, LF line endings, UTF-8)

### Development Rules

1. Avoid using `any` unless absolutely necessary.
2. Keep components small and reusable.
3. Avoid duplicated business logic.
4. Keep database operations inside appropriate feature service modules.
5. Validate form inputs using Zod.
6. Use TypeScript types consistently.
7. Never hardcode credentials or API keys.
8. Avoid unnecessary dependencies.
9. Keep business logic separate from UI components.
10. Use consistent error handling and loading states.

## Folder Structure

- `src/app/`: App entry, router, and global providers.
- `src/components/`: Reusable UI (`ui/`), layout (`layout/`), and shared (`shared/`) components.
- `src/features/`: Feature-sliced modules (`auth`, `dashboard`, `products`, `inventory`, `sales`, `purchases`, `suppliers`, `expenses`, `reports`, `settings`).
- `src/hooks/`: Shared custom React hooks.
- `src/lib/`: Third-party integrations (`supabase/`), `constants/`, and `utils/`.
- `src/styles/`: Global CSS and Tailwind configuration.
- `src/types/`: Global TypeScript definitions and generated Supabase types.

Use the `@` import alias for `src/`:

```ts
import { ProductCard } from '@/features/products/components/ProductCard';
import { supabase } from '@/lib/supabase/client';
```

## Git Workflow

### Branches

- `main` – stable, production-ready code
- `develop` – integration branch
- Feature / fix / docs branches:
  - `feature/<name>` (e.g., `feature/product-management`, `feature/inventory-management`, `feature/sales-management`)
  - `fix/<name>` (e.g., `fix/sales-calculation`)
  - `docs/<name>` (e.g., `docs/project-guidelines`)

### Commit Prefixes

- `feat:` – new feature
- `fix:` – bug fix
- `style:` – formatting, missing semicolons, etc.
- `refactor:` – code restructuring without behavior change
- `docs:` – documentation updates
- `test:` – adding or updating tests

### Rules

- No direct commits to `main`.
- Use feature branches for all changes.
- Submit pull requests into `develop`.
- Review changes before merging.
- Merge `develop` into `main` only when stable.
