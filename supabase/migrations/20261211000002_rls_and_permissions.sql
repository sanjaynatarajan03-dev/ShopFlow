-- ShopFlow Phase 1: Row Level Security (RLS) & Database Permissions
-- PostgreSQL 15+ (Supabase)

-- ---------------------------------------------------------------------------
-- 1. Hardened business lookup helpers
-- Owned by postgres (migration runner); SECURITY DEFINER bypasses RLS on
-- public.businesses safely without RLS recursion, using SET search_path = ''.
-- get_my_business_id() returns the business ID even when archived (is_active = false)
-- so owners can read historical records.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.get_my_business_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT id
  FROM public.businesses
  WHERE owner_id = auth.uid()
  LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.get_my_business_id() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_my_business_id() TO authenticated;

CREATE OR REPLACE FUNCTION public.is_my_business_active()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT COALESCE(
    (SELECT is_active FROM public.businesses WHERE owner_id = auth.uid() LIMIT 1),
    false
  );
$$;

REVOKE ALL ON FUNCTION public.is_my_business_active() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_my_business_active() TO authenticated;

-- ---------------------------------------------------------------------------
-- 2. Enable RLS on all 13 tables
-- ---------------------------------------------------------------------------
ALTER TABLE public.businesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stock_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.purchases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.purchase_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sale_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sale_returns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sale_return_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- 3. RLS Policies
-- Drop any legacy broad policies first, then create separate SELECT and write
-- policies so archived businesses retain historical read access while ordinary
-- writes are blocked.
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS categories_isolation ON public.categories;
DROP POLICY IF EXISTS products_isolation ON public.products;
DROP POLICY IF EXISTS suppliers_isolation ON public.suppliers;
DROP POLICY IF EXISTS expenses_isolation ON public.expenses;

-- businesses: owner_id = auth.uid() (no DELETE policy; archive via is_active = false)
CREATE POLICY businesses_select_own ON public.businesses
  FOR SELECT TO authenticated
  USING (owner_id = auth.uid());

CREATE POLICY businesses_insert_own ON public.businesses
  FOR INSERT TO authenticated
  WITH CHECK (owner_id = auth.uid());

CREATE POLICY businesses_update_own ON public.businesses
  FOR UPDATE TO authenticated
  USING (owner_id = auth.uid())
  WITH CHECK (owner_id = auth.uid());

-- categories: SELECT allowed even if archived; writes require active business
CREATE POLICY categories_select_own ON public.categories
  FOR SELECT TO authenticated
  USING (business_id = public.get_my_business_id());

CREATE POLICY categories_insert_active ON public.categories
  FOR INSERT TO authenticated
  WITH CHECK (business_id = public.get_my_business_id() AND public.is_my_business_active());

CREATE POLICY categories_update_active ON public.categories
  FOR UPDATE TO authenticated
  USING (business_id = public.get_my_business_id() AND public.is_my_business_active())
  WITH CHECK (business_id = public.get_my_business_id() AND public.is_my_business_active());

CREATE POLICY categories_delete_active ON public.categories
  FOR DELETE TO authenticated
  USING (business_id = public.get_my_business_id() AND public.is_my_business_active());

-- products: SELECT allowed even if archived; writes require active business
CREATE POLICY products_select_own ON public.products
  FOR SELECT TO authenticated
  USING (business_id = public.get_my_business_id());

CREATE POLICY products_insert_active ON public.products
  FOR INSERT TO authenticated
  WITH CHECK (business_id = public.get_my_business_id() AND public.is_my_business_active());

CREATE POLICY products_update_active ON public.products
  FOR UPDATE TO authenticated
  USING (business_id = public.get_my_business_id() AND public.is_my_business_active())
  WITH CHECK (business_id = public.get_my_business_id() AND public.is_my_business_active());

-- suppliers: SELECT allowed even if archived; writes require active business
CREATE POLICY suppliers_select_own ON public.suppliers
  FOR SELECT TO authenticated
  USING (business_id = public.get_my_business_id());

CREATE POLICY suppliers_insert_active ON public.suppliers
  FOR INSERT TO authenticated
  WITH CHECK (business_id = public.get_my_business_id() AND public.is_my_business_active());

CREATE POLICY suppliers_update_active ON public.suppliers
  FOR UPDATE TO authenticated
  USING (business_id = public.get_my_business_id() AND public.is_my_business_active())
  WITH CHECK (business_id = public.get_my_business_id() AND public.is_my_business_active());

CREATE POLICY suppliers_delete_active ON public.suppliers
  FOR DELETE TO authenticated
  USING (business_id = public.get_my_business_id() AND public.is_my_business_active());

-- expenses: SELECT allowed even if archived; writes require active business
CREATE POLICY expenses_select_own ON public.expenses
  FOR SELECT TO authenticated
  USING (business_id = public.get_my_business_id());

CREATE POLICY expenses_insert_active ON public.expenses
  FOR INSERT TO authenticated
  WITH CHECK (business_id = public.get_my_business_id() AND public.is_my_business_active());

CREATE POLICY expenses_update_active ON public.expenses
  FOR UPDATE TO authenticated
  USING (business_id = public.get_my_business_id() AND public.is_my_business_active())
  WITH CHECK (business_id = public.get_my_business_id() AND public.is_my_business_active());

CREATE POLICY expenses_delete_active ON public.expenses
  FOR DELETE TO authenticated
  USING (business_id = public.get_my_business_id() AND public.is_my_business_active());

-- Transactional & audit tables: SELECT-only for authenticated under RLS
CREATE POLICY stock_movements_select_own ON public.stock_movements
  FOR SELECT TO authenticated
  USING (business_id = public.get_my_business_id());

CREATE POLICY purchases_select_own ON public.purchases
  FOR SELECT TO authenticated
  USING (business_id = public.get_my_business_id());

CREATE POLICY purchase_items_select_own ON public.purchase_items
  FOR SELECT TO authenticated
  USING (business_id = public.get_my_business_id());

CREATE POLICY sales_select_own ON public.sales
  FOR SELECT TO authenticated
  USING (business_id = public.get_my_business_id());

CREATE POLICY sale_items_select_own ON public.sale_items
  FOR SELECT TO authenticated
  USING (business_id = public.get_my_business_id());

CREATE POLICY sale_returns_select_own ON public.sale_returns
  FOR SELECT TO authenticated
  USING (business_id = public.get_my_business_id());

CREATE POLICY sale_return_items_select_own ON public.sale_return_items
  FOR SELECT TO authenticated
  USING (business_id = public.get_my_business_id());

CREATE POLICY payments_select_own ON public.payments
  FOR SELECT TO authenticated
  USING (business_id = public.get_my_business_id());

-- ---------------------------------------------------------------------------
-- 4. Revoke ALL table privileges (including TRUNCATE, REFERENCES, TRIGGER)
--    from PUBLIC, anon, and authenticated on all 13 tables
-- ---------------------------------------------------------------------------
REVOKE ALL ON public.businesses FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.categories FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.products FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.stock_movements FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.suppliers FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.purchases FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.purchase_items FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.sales FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.sale_items FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.sale_returns FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.sale_return_items FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.payments FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.expenses FROM PUBLIC, anon, authenticated;

-- ---------------------------------------------------------------------------
-- 5. Grant minimum required privileges to authenticated
-- ---------------------------------------------------------------------------

-- businesses: SELECT, INSERT, and column-level UPDATE (no DELETE; id/owner_id/created_at/updated_at protected)
GRANT SELECT, INSERT ON public.businesses TO authenticated;
GRANT UPDATE (
  name,
  business_category,
  phone,
  address,
  currency,
  is_active
) ON public.businesses TO authenticated;

-- categories, suppliers, expenses: standard CRUD under RLS
GRANT SELECT, INSERT, UPDATE, DELETE ON public.categories TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.suppliers TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.expenses TO authenticated;

-- products: SELECT + column-level INSERT/UPDATE only (no DELETE; archive via is_active = false;
-- current_stock and updated_at are never directly writable by clients)
GRANT SELECT ON public.products TO authenticated;

GRANT INSERT (
  business_id,
  category_id,
  name,
  sku,
  barcode,
  unit,
  purchase_price,
  selling_price,
  reorder_threshold,
  attributes,
  is_active
) ON public.products TO authenticated;

GRANT UPDATE (
  category_id,
  name,
  sku,
  barcode,
  unit,
  purchase_price,
  selling_price,
  reorder_threshold,
  attributes,
  is_active
) ON public.products TO authenticated;

-- Transactional & audit tables: SELECT-only; all writes go through trusted RPCs
GRANT SELECT ON public.stock_movements TO authenticated;
GRANT SELECT ON public.purchases TO authenticated;
GRANT SELECT ON public.purchase_items TO authenticated;
GRANT SELECT ON public.sales TO authenticated;
GRANT SELECT ON public.sale_items TO authenticated;
GRANT SELECT ON public.sale_returns TO authenticated;
GRANT SELECT ON public.sale_return_items TO authenticated;
GRANT SELECT ON public.payments TO authenticated;
