-- ShopFlow Phase 1: Core 13-Table Relational Schema
-- PostgreSQL 15+ (Supabase)

-- ---------------------------------------------------------------------------
-- Helper trigger function for updated_at
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at := pg_catalog.now();
  RETURN NEW;
END;
$$;

-- ---------------------------------------------------------------------------
-- 1. businesses
-- Note: owner_id uses ON DELETE RESTRICT to prevent accidental cascade-deletion
-- of transactional history when an auth.users record is removed. Account
-- deletion/data-retention must go through an explicit archival workflow.
-- ---------------------------------------------------------------------------
CREATE TABLE public.businesses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE RESTRICT,
  name text NOT NULL,
  business_category text NOT NULL CHECK (
    business_category IN ('grocery', 'stationery', 'clothing_accessories')
  ),
  phone text,
  address text,
  currency text NOT NULL DEFAULT 'INR',
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_businesses_owner_id ON public.businesses (owner_id);

CREATE TRIGGER trg_businesses_updated_at
  BEFORE UPDATE ON public.businesses
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 2. categories
-- ---------------------------------------------------------------------------
CREATE TABLE public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_categories_business_id UNIQUE (business_id, id)
);

CREATE UNIQUE INDEX uq_categories_business_name
  ON public.categories (business_id, lower(name));
CREATE INDEX idx_categories_business_id
  ON public.categories (business_id);

CREATE TRIGGER trg_categories_updated_at
  BEFORE UPDATE ON public.categories
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 3. products
-- ---------------------------------------------------------------------------
CREATE TABLE public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  category_id uuid,
  name text NOT NULL,
  sku text,
  barcode text,
  unit text NOT NULL DEFAULT 'pcs',
  purchase_price numeric(12, 2) NOT NULL DEFAULT 0 CHECK (purchase_price >= 0),
  selling_price numeric(12, 2) NOT NULL DEFAULT 0 CHECK (selling_price >= 0),
  current_stock numeric(12, 3) NOT NULL DEFAULT 0 CHECK (current_stock >= 0),
  reorder_threshold numeric(12, 3) NOT NULL DEFAULT 0 CHECK (reorder_threshold >= 0),
  attributes jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_products_business_id UNIQUE (business_id, id),
  CONSTRAINT fk_products_category
    FOREIGN KEY (business_id, category_id)
    REFERENCES public.categories(business_id, id)
    ON DELETE SET NULL (category_id)
);

CREATE UNIQUE INDEX uq_products_business_sku
  ON public.products (business_id, sku)
  WHERE sku IS NOT NULL;
CREATE UNIQUE INDEX uq_products_business_barcode
  ON public.products (business_id, barcode)
  WHERE barcode IS NOT NULL;
CREATE INDEX idx_products_business_id
  ON public.products (business_id);
CREATE INDEX idx_products_business_active
  ON public.products (business_id, is_active);
CREATE INDEX idx_products_low_stock
  ON public.products (business_id, current_stock, reorder_threshold)
  WHERE is_active = true;

CREATE TRIGGER trg_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 4. stock_movements
-- Note: reference_type and reference_id are polymorphic references (not
-- enforced by foreign keys) and are validated exclusively by trusted RPCs.
-- ---------------------------------------------------------------------------
CREATE TABLE public.stock_movements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  product_id uuid NOT NULL,
  movement_type text NOT NULL CHECK (
    movement_type IN (
      'opening',
      'purchase_receive',
      'sale',
      'sale_return',
      'sale_cancel',
      'adjustment'
    )
  ),
  quantity_delta numeric(12, 3) NOT NULL CHECK (quantity_delta <> 0),
  balance_after numeric(12, 3) NOT NULL CHECK (balance_after >= 0),
  reference_type text,
  reference_id uuid,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT fk_stock_movements_product
    FOREIGN KEY (business_id, product_id)
    REFERENCES public.products(business_id, id)
    ON DELETE RESTRICT
);

CREATE INDEX idx_stock_movements_business_product
  ON public.stock_movements (business_id, product_id, created_at DESC);
CREATE INDEX idx_stock_movements_reference
  ON public.stock_movements (reference_type, reference_id);

-- ---------------------------------------------------------------------------
-- 5. suppliers
-- ---------------------------------------------------------------------------
CREATE TABLE public.suppliers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  name text NOT NULL,
  phone text,
  email text,
  address text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_suppliers_business_id UNIQUE (business_id, id)
);

CREATE INDEX idx_suppliers_business_id ON public.suppliers (business_id);

CREATE TRIGGER trg_suppliers_updated_at
  BEFORE UPDATE ON public.suppliers
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 6. purchases
-- ---------------------------------------------------------------------------
CREATE TABLE public.purchases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  supplier_id uuid,
  purchase_number text NOT NULL,
  status text NOT NULL DEFAULT 'ordered' CHECK (
    status IN ('ordered', 'partially_received', 'received', 'cancelled')
  ),
  total_amount numeric(12, 2) NOT NULL DEFAULT 0 CHECK (total_amount >= 0),
  purchased_at timestamptz NOT NULL DEFAULT now(),
  received_at timestamptz,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_purchases_business_id UNIQUE (business_id, id),
  CONSTRAINT uq_purchases_business_number UNIQUE (business_id, purchase_number),
  CONSTRAINT fk_purchases_supplier
    FOREIGN KEY (business_id, supplier_id)
    REFERENCES public.suppliers(business_id, id)
    ON DELETE SET NULL (supplier_id)
);

CREATE INDEX idx_purchases_business_date
  ON public.purchases (business_id, purchased_at DESC);

CREATE TRIGGER trg_purchases_updated_at
  BEFORE UPDATE ON public.purchases
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 7. purchase_items
-- ---------------------------------------------------------------------------
CREATE TABLE public.purchase_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  purchase_id uuid NOT NULL,
  product_id uuid NOT NULL,
  quantity numeric(12, 3) NOT NULL CHECK (quantity > 0),
  received_quantity numeric(12, 3) NOT NULL DEFAULT 0 CHECK (
    received_quantity >= 0 AND received_quantity <= quantity
  ),
  unit_cost numeric(12, 2) NOT NULL CHECK (unit_cost >= 0),
  line_total numeric(12, 2) NOT NULL CHECK (line_total >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT fk_purchase_items_purchase
    FOREIGN KEY (business_id, purchase_id)
    REFERENCES public.purchases(business_id, id)
    ON DELETE CASCADE,
  CONSTRAINT fk_purchase_items_product
    FOREIGN KEY (business_id, product_id)
    REFERENCES public.products(business_id, id)
    ON DELETE RESTRICT
);

CREATE INDEX idx_purchase_items_purchase_id
  ON public.purchase_items (purchase_id);

-- ---------------------------------------------------------------------------
-- 8. sales
-- ---------------------------------------------------------------------------
CREATE TABLE public.sales (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  receipt_number text NOT NULL,
  status text NOT NULL DEFAULT 'completed' CHECK (
    status IN ('completed', 'partially_returned', 'returned', 'cancelled')
  ),
  subtotal numeric(12, 2) NOT NULL CHECK (subtotal >= 0),
  discount_amount numeric(12, 2) NOT NULL DEFAULT 0 CHECK (
    discount_amount >= 0 AND discount_amount <= subtotal
  ),
  total_amount numeric(12, 2) NOT NULL CHECK (
    total_amount >= 0 AND total_amount = subtotal - discount_amount
  ),
  sold_at timestamptz NOT NULL DEFAULT now(),
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_sales_business_id UNIQUE (business_id, id),
  CONSTRAINT uq_sales_business_receipt UNIQUE (business_id, receipt_number)
);

CREATE INDEX idx_sales_business_date
  ON public.sales (business_id, sold_at DESC);

CREATE TRIGGER trg_sales_updated_at
  BEFORE UPDATE ON public.sales
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 9. sale_items
-- ---------------------------------------------------------------------------
CREATE TABLE public.sale_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  sale_id uuid NOT NULL,
  product_id uuid NOT NULL,
  product_name text NOT NULL,
  quantity numeric(12, 3) NOT NULL CHECK (quantity > 0),
  returned_quantity numeric(12, 3) NOT NULL DEFAULT 0 CHECK (
    returned_quantity >= 0 AND returned_quantity <= quantity
  ),
  unit_price numeric(12, 2) NOT NULL CHECK (unit_price >= 0),
  line_total numeric(12, 2) NOT NULL CHECK (line_total >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_sale_items_business_id UNIQUE (business_id, id),
  CONSTRAINT uq_sale_items_business_sale_id UNIQUE (business_id, sale_id, id),
  CONSTRAINT fk_sale_items_sale
    FOREIGN KEY (business_id, sale_id)
    REFERENCES public.sales(business_id, id)
    ON DELETE CASCADE,
  CONSTRAINT fk_sale_items_product
    FOREIGN KEY (business_id, product_id)
    REFERENCES public.products(business_id, id)
    ON DELETE RESTRICT
);

CREATE INDEX idx_sale_items_sale_id ON public.sale_items (sale_id);

-- ---------------------------------------------------------------------------
-- 10. sale_returns
-- ---------------------------------------------------------------------------
CREATE TABLE public.sale_returns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  sale_id uuid NOT NULL,
  return_number text NOT NULL,
  total_refund_amount numeric(12, 2) NOT NULL CHECK (total_refund_amount >= 0),
  reason text,
  returned_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_sale_returns_business_id UNIQUE (business_id, id),
  CONSTRAINT uq_sale_returns_business_sale_id UNIQUE (business_id, sale_id, id),
  CONSTRAINT uq_sale_returns_business_number UNIQUE (business_id, return_number),
  CONSTRAINT fk_sale_returns_sale
    FOREIGN KEY (business_id, sale_id)
    REFERENCES public.sales(business_id, id)
    ON DELETE RESTRICT
);

CREATE INDEX idx_sale_returns_business_sale
  ON public.sale_returns (business_id, sale_id);

-- ---------------------------------------------------------------------------
-- 11. sale_return_items
-- ---------------------------------------------------------------------------
CREATE TABLE public.sale_return_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  sale_id uuid NOT NULL,
  sale_return_id uuid NOT NULL,
  sale_item_id uuid NOT NULL,
  quantity numeric(12, 3) NOT NULL CHECK (quantity > 0),
  refund_amount numeric(12, 2) NOT NULL CHECK (refund_amount >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT fk_sale_return_items_return
    FOREIGN KEY (business_id, sale_id, sale_return_id)
    REFERENCES public.sale_returns(business_id, sale_id, id)
    ON DELETE CASCADE,
  CONSTRAINT fk_sale_return_items_sale_item
    FOREIGN KEY (business_id, sale_id, sale_item_id)
    REFERENCES public.sale_items(business_id, sale_id, id)
    ON DELETE RESTRICT
);

CREATE INDEX idx_sale_return_items_return_id
  ON public.sale_return_items (sale_return_id);

-- ---------------------------------------------------------------------------
-- 12. payments
-- ---------------------------------------------------------------------------
CREATE TABLE public.payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  sale_id uuid NOT NULL,
  sale_return_id uuid,
  payment_type text NOT NULL DEFAULT 'payment' CHECK (
    payment_type IN ('payment', 'refund')
  ),
  method text NOT NULL CHECK (
    method IN ('cash', 'upi', 'card', 'other')
  ),
  amount numeric(12, 2) NOT NULL CHECK (amount >= 0),
  status text NOT NULL DEFAULT 'recorded' CHECK (
    status IN ('recorded', 'voided', 'failed')
  ),
  paid_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT chk_payments_return_ref CHECK (
    (payment_type = 'payment' AND sale_return_id IS NULL)
    OR (payment_type = 'refund' AND sale_return_id IS NOT NULL)
  ),
  CONSTRAINT fk_payments_sale
    FOREIGN KEY (business_id, sale_id)
    REFERENCES public.sales(business_id, id)
    ON DELETE CASCADE,
  CONSTRAINT fk_payments_sale_return
    FOREIGN KEY (business_id, sale_id, sale_return_id)
    REFERENCES public.sale_returns(business_id, sale_id, id)
    ON DELETE RESTRICT
);

CREATE INDEX idx_payments_sale_id ON public.payments (sale_id);
CREATE INDEX idx_payments_business_date ON public.payments (business_id, paid_at DESC);

-- ---------------------------------------------------------------------------
-- 13. expenses
-- ---------------------------------------------------------------------------
CREATE TABLE public.expenses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  category text NOT NULL,
  amount numeric(12, 2) NOT NULL CHECK (amount > 0),
  payment_method text NOT NULL CHECK (
    payment_method IN ('cash', 'upi', 'card', 'other')
  ),
  expense_date date NOT NULL DEFAULT CURRENT_DATE,
  description text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_expenses_business_date
  ON public.expenses (business_id, expense_date DESC);

CREATE TRIGGER trg_expenses_updated_at
  BEFORE UPDATE ON public.expenses
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
