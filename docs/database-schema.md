# ShopFlow Database Schema (Proposed)

> [!NOTE]
> **Status: Proposed.** All schema decisions in this document are proposed and must be reviewed and approved before creating actual database tables or migrations.

## Design Principles

1. **Naming:**
   - Tables: `lowercase snake_case` (e.g., `businesses`, `products`, `sales_orders`).
   - Columns: `snake_case`.
2. **Audit Timestamps:**
   - Every table includes `created_at` (`timestamptz`, default `now()`) and `updated_at` (`timestamptz`, default `now()`).
3. **Business Ownership & Isolation:**
   - Every business-owned table includes a non-null `business_id` foreign key referencing `businesses(id)`.
   - Row Level Security (RLS) is enabled on all tables.
   - Policies restrict access to rows where `business_id` matches the authenticated user's authorized business.
4. **MVP Scope:**
   - One business workspace per user account.
   - Support for Grocery / Provision, Stationery, and Clothing & Accessories store categories.
