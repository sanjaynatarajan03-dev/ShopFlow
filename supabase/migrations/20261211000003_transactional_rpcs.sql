-- ShopFlow Phase 1: Transactional RPC Functions
-- PostgreSQL 15+ (Supabase)
-- All 8 functions use SECURITY DEFINER, SET search_path = '', and explicit auth.uid() ownership checks.

-- ---------------------------------------------------------------------------
-- 1. create_sale (Active business required)
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.create_sale(
  p_receipt_number text,
  p_discount_amount numeric,
  p_items jsonb,
  p_payments jsonb,
  p_notes text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_business_id uuid;
  v_is_active boolean;
  v_sale_id uuid;
  v_subtotal numeric(12, 2) := 0;
  v_discount numeric(12, 2);
  v_total_amount numeric(12, 2) := 0;
  v_payment_sum numeric(12, 2) := 0;
  v_raw jsonb;
  v_product record;
  v_req record;
  v_new_stock numeric(12, 3);
  v_pay record;
  c_uuid_re constant text := '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$';
  c_num_re constant text := '^-?\d+(\.\d+)?$';
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  IF p_receipt_number IS NULL OR btrim(p_receipt_number) = '' THEN
    RAISE EXCEPTION 'Receipt number is required';
  END IF;

  v_discount := COALESCE(p_discount_amount, 0);
  IF v_discount < 0 THEN
    RAISE EXCEPTION 'Discount amount cannot be negative';
  END IF;

  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'Sale must contain a non-empty items array';
  END IF;

  IF p_payments IS NULL OR jsonb_typeof(p_payments) <> 'array' THEN
    RAISE EXCEPTION 'Payments must be a JSON array';
  END IF;

  SELECT id, is_active INTO v_business_id, v_is_active
  FROM public.businesses
  WHERE owner_id = v_uid
  LIMIT 1;

  IF v_business_id IS NULL THEN
    RAISE EXCEPTION 'Business not found for authenticated user';
  END IF;

  IF NOT v_is_active THEN
    RAISE EXCEPTION 'Business is archived; new sales are not permitted';
  END IF;

  -- Validate every raw item before aggregation
  FOR v_raw IN SELECT elem FROM jsonb_array_elements(p_items) AS elem
  LOOP
    IF jsonb_typeof(v_raw) <> 'object'
       OR NULLIF(btrim(v_raw->>'product_id'), '') IS NULL
       OR NULLIF(btrim(v_raw->>'quantity'), '') IS NULL THEN
      RAISE EXCEPTION 'Each sale item must be an object with product_id and quantity';
    END IF;

    IF btrim(v_raw->>'product_id') !~* c_uuid_re THEN
      RAISE EXCEPTION 'Invalid product_id UUID: %', v_raw->>'product_id';
    END IF;

    IF btrim(v_raw->>'quantity') !~ c_num_re OR (v_raw->>'quantity')::numeric(12, 3) <= 0 THEN
      RAISE EXCEPTION 'Item quantity must be a positive number';
    END IF;
  END LOOP;

  -- Validate every raw payment before aggregation
  FOR v_raw IN SELECT elem FROM jsonb_array_elements(p_payments) AS elem
  LOOP
    IF jsonb_typeof(v_raw) <> 'object'
       OR NULLIF(btrim(v_raw->>'method'), '') IS NULL
       OR NULLIF(btrim(v_raw->>'amount'), '') IS NULL THEN
      RAISE EXCEPTION 'Each payment must be an object with method and amount';
    END IF;

    IF btrim(v_raw->>'method') NOT IN ('cash', 'upi', 'card', 'other') THEN
      RAISE EXCEPTION 'Invalid payment method: %', v_raw->>'method';
    END IF;

    IF btrim(v_raw->>'amount') !~ c_num_re OR (v_raw->>'amount')::numeric(12, 2) < 0 THEN
      RAISE EXCEPTION 'Payment amount must be a non-negative number';
    END IF;
  END LOOP;

  -- Lock all affected products in deterministic ascending product_id order
  FOR v_req IN
    SELECT
      (elem->>'product_id')::uuid AS product_id,
      SUM((elem->>'quantity')::numeric(12, 3)) AS total_qty
    FROM jsonb_array_elements(p_items) AS elem
    GROUP BY (elem->>'product_id')::uuid
    ORDER BY (elem->>'product_id')::uuid ASC
  LOOP
    SELECT id, name, selling_price, current_stock, is_active
    INTO v_product
    FROM public.products
    WHERE id = v_req.product_id
      AND business_id = v_business_id
    FOR UPDATE;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Product % not found in business', v_req.product_id;
    END IF;

    IF NOT v_product.is_active THEN
      RAISE EXCEPTION 'Product % is archived', v_product.name;
    END IF;

    IF v_product.current_stock < v_req.total_qty THEN
      RAISE EXCEPTION 'Insufficient stock for product % (available: %, requested: %)',
        v_product.name, v_product.current_stock, v_req.total_qty;
    END IF;

    v_subtotal := v_subtotal + round(v_req.total_qty * v_product.selling_price, 2);
  END LOOP;

  IF v_discount > v_subtotal THEN
    RAISE EXCEPTION 'Discount (%) cannot exceed subtotal (%)', v_discount, v_subtotal;
  END IF;

  v_total_amount := v_subtotal - v_discount;

  SELECT COALESCE(SUM((elem->>'amount')::numeric(12, 2)), 0)
  INTO v_payment_sum
  FROM jsonb_array_elements(p_payments) AS elem;

  IF v_total_amount > 0 AND jsonb_array_length(p_payments) = 0 THEN
    RAISE EXCEPTION 'Non-zero sale requires at least one payment';
  END IF;

  IF v_payment_sum <> v_total_amount THEN
    RAISE EXCEPTION 'Payment total (%) must equal sale total (%)', v_payment_sum, v_total_amount;
  END IF;

  INSERT INTO public.sales (
    business_id, receipt_number, status, subtotal, discount_amount, total_amount, notes
  )
  VALUES (
    v_business_id, btrim(p_receipt_number), 'completed', v_subtotal, v_discount, v_total_amount, p_notes
  )
  RETURNING id INTO v_sale_id;

  FOR v_req IN
    SELECT
      (elem->>'product_id')::uuid AS product_id,
      SUM((elem->>'quantity')::numeric(12, 3)) AS total_qty
    FROM jsonb_array_elements(p_items) AS elem
    GROUP BY (elem->>'product_id')::uuid
    ORDER BY (elem->>'product_id')::uuid ASC
  LOOP
    SELECT id, name, selling_price, current_stock
    INTO v_product
    FROM public.products
    WHERE id = v_req.product_id
      AND business_id = v_business_id;

    v_new_stock := v_product.current_stock - v_req.total_qty;

    INSERT INTO public.sale_items (
      business_id, sale_id, product_id, product_name, quantity, unit_price, line_total
    )
    VALUES (
      v_business_id,
      v_sale_id,
      v_product.id,
      v_product.name,
      v_req.total_qty,
      v_product.selling_price,
      round(v_req.total_qty * v_product.selling_price, 2)
    );

    UPDATE public.products
    SET current_stock = v_new_stock
    WHERE id = v_product.id
      AND business_id = v_business_id;

    INSERT INTO public.stock_movements (
      business_id, product_id, movement_type, quantity_delta, balance_after, reference_type, reference_id
    )
    VALUES (
      v_business_id, v_product.id, 'sale', -v_req.total_qty, v_new_stock, 'sale', v_sale_id
    );
  END LOOP;

  FOR v_pay IN
    SELECT
      btrim(elem->>'method') AS method,
      (elem->>'amount')::numeric(12, 2) AS amount
    FROM jsonb_array_elements(p_payments) AS elem
  LOOP
    INSERT INTO public.payments (
      business_id, sale_id, payment_type, method, amount, status
    )
    VALUES (
      v_business_id, v_sale_id, 'payment', v_pay.method, v_pay.amount, 'recorded'
    );
  END LOOP;

  RETURN v_sale_id;
END;
$$;

REVOKE ALL ON FUNCTION public.create_sale(text, numeric, jsonb, jsonb, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_sale(text, numeric, jsonb, jsonb, text) TO authenticated;

-- ---------------------------------------------------------------------------
-- 2. create_purchase (Active business required)
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.create_purchase(
  p_purchase_number text,
  p_supplier_id uuid DEFAULT NULL,
  p_items jsonb DEFAULT '[]'::jsonb,
  p_notes text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_business_id uuid;
  v_is_active boolean;
  v_purchase_id uuid;
  v_total_amount numeric(12, 2) := 0;
  v_raw jsonb;
  v_req record;
  v_prod_active boolean;
  v_line_total numeric(12, 2);
  c_uuid_re constant text := '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$';
  c_num_re constant text := '^-?\d+(\.\d+)?$';
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  IF p_purchase_number IS NULL OR btrim(p_purchase_number) = '' THEN
    RAISE EXCEPTION 'Purchase number is required';
  END IF;

  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'Purchase must contain a non-empty items array';
  END IF;

  SELECT id, is_active INTO v_business_id, v_is_active
  FROM public.businesses
  WHERE owner_id = v_uid
  LIMIT 1;

  IF v_business_id IS NULL THEN
    RAISE EXCEPTION 'Business not found for authenticated user';
  END IF;

  IF NOT v_is_active THEN
    RAISE EXCEPTION 'Business is archived; new purchases are not permitted';
  END IF;

  IF p_supplier_id IS NOT NULL THEN
    PERFORM 1
    FROM public.suppliers
    WHERE id = p_supplier_id
      AND business_id = v_business_id;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Supplier % not found in business', p_supplier_id;
    END IF;
  END IF;

  -- Validate every raw item before processing
  FOR v_raw IN SELECT elem FROM jsonb_array_elements(p_items) AS elem
  LOOP
    IF jsonb_typeof(v_raw) <> 'object'
       OR NULLIF(btrim(v_raw->>'product_id'), '') IS NULL
       OR NULLIF(btrim(v_raw->>'quantity'), '') IS NULL
       OR NULLIF(btrim(v_raw->>'unit_cost'), '') IS NULL THEN
      RAISE EXCEPTION 'Each purchase item must be an object with product_id, quantity, and unit_cost';
    END IF;

    IF btrim(v_raw->>'product_id') !~* c_uuid_re THEN
      RAISE EXCEPTION 'Invalid product_id UUID: %', v_raw->>'product_id';
    END IF;

    IF btrim(v_raw->>'quantity') !~ c_num_re OR (v_raw->>'quantity')::numeric(12, 3) <= 0 THEN
      RAISE EXCEPTION 'Purchase item quantity must be positive';
    END IF;

    IF btrim(v_raw->>'unit_cost') !~ c_num_re OR (v_raw->>'unit_cost')::numeric(12, 2) < 0 THEN
      RAISE EXCEPTION 'Purchase item unit_cost cannot be negative';
    END IF;
  END LOOP;

  -- Validate all products belong to business and are active
  FOR v_req IN
    SELECT DISTINCT (elem->>'product_id')::uuid AS product_id
    FROM jsonb_array_elements(p_items) AS elem
    ORDER BY (elem->>'product_id')::uuid ASC
  LOOP
    SELECT is_active INTO v_prod_active
    FROM public.products
    WHERE id = v_req.product_id
      AND business_id = v_business_id;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Product % not found in business', v_req.product_id;
    END IF;

    IF NOT v_prod_active THEN
      RAISE EXCEPTION 'Product % is archived', v_req.product_id;
    END IF;
  END LOOP;

  INSERT INTO public.purchases (
    business_id, supplier_id, purchase_number, status, total_amount, notes
  )
  VALUES (
    v_business_id, p_supplier_id, btrim(p_purchase_number), 'ordered', 0, p_notes
  )
  RETURNING id INTO v_purchase_id;

  FOR v_raw IN SELECT elem FROM jsonb_array_elements(p_items) AS elem
  LOOP
    v_line_total := round(
      (v_raw->>'quantity')::numeric(12, 3) * (v_raw->>'unit_cost')::numeric(12, 2),
      2
    );
    v_total_amount := v_total_amount + v_line_total;

    INSERT INTO public.purchase_items (
      business_id, purchase_id, product_id, quantity, unit_cost, line_total
    )
    VALUES (
      v_business_id,
      v_purchase_id,
      (v_raw->>'product_id')::uuid,
      (v_raw->>'quantity')::numeric(12, 3),
      (v_raw->>'unit_cost')::numeric(12, 2),
      v_line_total
    );
  END LOOP;

  UPDATE public.purchases
  SET total_amount = v_total_amount
  WHERE id = v_purchase_id
    AND business_id = v_business_id;

  RETURN v_purchase_id;
END;
$$;

REVOKE ALL ON FUNCTION public.create_purchase(text, uuid, jsonb, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_purchase(text, uuid, jsonb, text) TO authenticated;

-- ---------------------------------------------------------------------------
-- 3. receive_purchase_items (Active business required)
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.receive_purchase_items(
  p_purchase_id uuid,
  p_items jsonb
)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_business_id uuid;
  v_is_active boolean;
  v_purchase record;
  v_raw jsonb;
  v_req record;
  v_pitem record;
  v_product record;
  v_new_stock numeric(12, 3);
  v_unreceived_count integer;
  v_new_status text;
  c_uuid_re constant text := '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$';
  c_num_re constant text := '^-?\d+(\.\d+)?$';
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  IF p_purchase_id IS NULL THEN
    RAISE EXCEPTION 'Purchase ID is required';
  END IF;

  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'Must specify a non-empty items array to receive';
  END IF;

  SELECT id, is_active INTO v_business_id, v_is_active
  FROM public.businesses
  WHERE owner_id = v_uid
  LIMIT 1;

  IF v_business_id IS NULL THEN
    RAISE EXCEPTION 'Business not found for authenticated user';
  END IF;

  IF NOT v_is_active THEN
    RAISE EXCEPTION 'Business is archived; receiving stock is not permitted';
  END IF;

  -- Validate every raw item before aggregation
  FOR v_raw IN SELECT elem FROM jsonb_array_elements(p_items) AS elem
  LOOP
    IF jsonb_typeof(v_raw) <> 'object'
       OR NULLIF(btrim(v_raw->>'purchase_item_id'), '') IS NULL
       OR NULLIF(btrim(v_raw->>'quantity'), '') IS NULL THEN
      RAISE EXCEPTION 'Each receive item must be an object with purchase_item_id and quantity';
    END IF;

    IF btrim(v_raw->>'purchase_item_id') !~* c_uuid_re THEN
      RAISE EXCEPTION 'Invalid purchase_item_id UUID: %', v_raw->>'purchase_item_id';
    END IF;

    IF btrim(v_raw->>'quantity') !~ c_num_re OR (v_raw->>'quantity')::numeric(12, 3) <= 0 THEN
      RAISE EXCEPTION 'Receive quantity must be positive';
    END IF;
  END LOOP;

  SELECT id, status
  INTO v_purchase
  FROM public.purchases
  WHERE id = p_purchase_id
    AND business_id = v_business_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Purchase not found';
  END IF;

  IF v_purchase.status NOT IN ('ordered', 'partially_received') THEN
    RAISE EXCEPTION 'Cannot receive items for purchase in status %', v_purchase.status;
  END IF;

  -- Lock all affected products in deterministic ascending product_id order
  FOR v_req IN
    SELECT DISTINCT pi.product_id
    FROM jsonb_array_elements(p_items) AS elem
    JOIN public.purchase_items pi
      ON pi.id = (elem->>'purchase_item_id')::uuid
     AND pi.purchase_id = p_purchase_id
     AND pi.business_id = v_business_id
    ORDER BY pi.product_id ASC
  LOOP
    PERFORM 1
    FROM public.products
    WHERE id = v_req.product_id
      AND business_id = v_business_id
    FOR UPDATE;
  END LOOP;

  FOR v_req IN
    SELECT
      (elem->>'purchase_item_id')::uuid AS purchase_item_id,
      SUM((elem->>'quantity')::numeric(12, 3)) AS receive_qty
    FROM jsonb_array_elements(p_items) AS elem
    GROUP BY (elem->>'purchase_item_id')::uuid
    ORDER BY (elem->>'purchase_item_id')::uuid ASC
  LOOP
    SELECT id, product_id, quantity, received_quantity
    INTO v_pitem
    FROM public.purchase_items
    WHERE id = v_req.purchase_item_id
      AND purchase_id = p_purchase_id
      AND business_id = v_business_id
    FOR UPDATE;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Purchase item % not found', v_req.purchase_item_id;
    END IF;

    IF v_pitem.received_quantity + v_req.receive_qty > v_pitem.quantity THEN
      RAISE EXCEPTION 'Cannot receive more than ordered quantity for item %', v_req.purchase_item_id;
    END IF;

    SELECT id, current_stock
    INTO v_product
    FROM public.products
    WHERE id = v_pitem.product_id
      AND business_id = v_business_id;

    v_new_stock := v_product.current_stock + v_req.receive_qty;

    UPDATE public.purchase_items
    SET received_quantity = received_quantity + v_req.receive_qty
    WHERE id = v_pitem.id
      AND business_id = v_business_id;

    UPDATE public.products
    SET current_stock = v_new_stock
    WHERE id = v_product.id
      AND business_id = v_business_id;

    INSERT INTO public.stock_movements (
      business_id, product_id, movement_type, quantity_delta, balance_after, reference_type, reference_id
    )
    VALUES (
      v_business_id, v_product.id, 'purchase_receive', v_req.receive_qty, v_new_stock, 'purchase', p_purchase_id
    );
  END LOOP;

  SELECT COUNT(*)
  INTO v_unreceived_count
  FROM public.purchase_items
  WHERE purchase_id = p_purchase_id
    AND business_id = v_business_id
    AND received_quantity < quantity;

  IF v_unreceived_count = 0 THEN
    v_new_status := 'received';
    UPDATE public.purchases
    SET status = v_new_status, received_at = pg_catalog.now()
    WHERE id = p_purchase_id AND business_id = v_business_id;
  ELSE
    v_new_status := 'partially_received';
    UPDATE public.purchases
    SET status = v_new_status
    WHERE id = p_purchase_id AND business_id = v_business_id;
  END IF;

  RETURN v_new_status;
END;
$$;

REVOKE ALL ON FUNCTION public.receive_purchase_items(uuid, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.receive_purchase_items(uuid, jsonb) TO authenticated;

-- ---------------------------------------------------------------------------
-- 4. create_sale_return (Allowed for archived businesses for historical obligations)
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.create_sale_return(
  p_sale_id uuid,
  p_return_number text,
  p_items jsonb,
  p_refund_method text,
  p_reason text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_business_id uuid;
  v_sale record;
  v_return_id uuid;
  v_collected numeric(12, 2);
  v_already_refunded numeric(12, 2);
  v_remaining_sale_refundable numeric(12, 2);
  v_total_refund numeric(12, 2) := 0;
  v_raw jsonb;
  v_req record;
  v_sitem record;
  v_product record;
  v_effective_item_total numeric(12, 2);
  v_item_already_refunded numeric(12, 2);
  v_remaining_refundable numeric(12, 2);
  v_item_refund numeric(12, 2);
  v_new_stock numeric(12, 3);
  v_unreturned_count integer;
  v_alloc_item record;
  v_alloc_map jsonb := '{}'::jsonb;
  v_alloc_running numeric(12, 2) := 0;
  v_alloc_count integer;
  v_alloc_idx integer := 0;
  v_alloc_val numeric(12, 2);
  c_uuid_re constant text := '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$';
  c_num_re constant text := '^-?\d+(\.\d+)?$';
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  IF p_sale_id IS NULL THEN
    RAISE EXCEPTION 'Sale ID is required';
  END IF;

  IF p_return_number IS NULL OR btrim(p_return_number) = '' THEN
    RAISE EXCEPTION 'Return number is required';
  END IF;

  IF p_refund_method IS NULL OR p_refund_method NOT IN ('cash', 'upi', 'card', 'other') THEN
    RAISE EXCEPTION 'Invalid refund method: %', p_refund_method;
  END IF;

  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'Return must contain a non-empty items array';
  END IF;

  SELECT id INTO v_business_id
  FROM public.businesses
  WHERE owner_id = v_uid
  LIMIT 1;

  IF v_business_id IS NULL THEN
    RAISE EXCEPTION 'Business not found for authenticated user';
  END IF;

  -- Validate every raw item before aggregation
  FOR v_raw IN SELECT elem FROM jsonb_array_elements(p_items) AS elem
  LOOP
    IF jsonb_typeof(v_raw) <> 'object'
       OR NULLIF(btrim(v_raw->>'sale_item_id'), '') IS NULL
       OR NULLIF(btrim(v_raw->>'quantity'), '') IS NULL THEN
      RAISE EXCEPTION 'Each return item must be an object with sale_item_id and quantity';
    END IF;

    IF btrim(v_raw->>'sale_item_id') !~* c_uuid_re THEN
      RAISE EXCEPTION 'Invalid sale_item_id UUID: %', v_raw->>'sale_item_id';
    END IF;

    IF btrim(v_raw->>'quantity') !~ c_num_re OR (v_raw->>'quantity')::numeric(12, 3) <= 0 THEN
      RAISE EXCEPTION 'Return quantity must be positive';
    END IF;
  END LOOP;

  SELECT id, status, subtotal, total_amount
  INTO v_sale
  FROM public.sales
  WHERE id = p_sale_id
    AND business_id = v_business_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Sale not found';
  END IF;

  IF v_sale.status NOT IN ('completed', 'partially_returned') THEN
    RAISE EXCEPTION 'Cannot return items for sale in status %', v_sale.status;
  END IF;

  SELECT
    COALESCE(SUM(amount) FILTER (WHERE payment_type = 'payment' AND status = 'recorded'), 0),
    COALESCE(SUM(amount) FILTER (WHERE payment_type = 'refund' AND status = 'recorded'), 0)
  INTO v_collected, v_already_refunded
  FROM public.payments
  WHERE sale_id = p_sale_id
    AND business_id = v_business_id;

  v_remaining_sale_refundable := GREATEST(v_collected - v_already_refunded, 0);

  -- Deterministically allocate sales.total_amount across all sale_items (ORDER BY id ASC)
  SELECT COUNT(*) INTO v_alloc_count
  FROM public.sale_items
  WHERE sale_id = p_sale_id
    AND business_id = v_business_id;

  FOR v_alloc_item IN
    SELECT id, line_total
    FROM public.sale_items
    WHERE sale_id = p_sale_id
      AND business_id = v_business_id
    ORDER BY id ASC
  LOOP
    v_alloc_idx := v_alloc_idx + 1;
    IF v_alloc_idx = v_alloc_count THEN
      v_alloc_val := GREATEST(v_sale.total_amount - v_alloc_running, 0);
    ELSIF v_sale.subtotal > 0 THEN
      v_alloc_val := LEAST(
        round(v_alloc_item.line_total * (v_sale.total_amount / v_sale.subtotal), 2),
        GREATEST(v_sale.total_amount - v_alloc_running, 0)
      );
    ELSE
      v_alloc_val := 0;
    END IF;
    v_alloc_running := v_alloc_running + v_alloc_val;
    v_alloc_map := jsonb_set(v_alloc_map, ARRAY[v_alloc_item.id::text], to_jsonb(v_alloc_val));
  END LOOP;

  -- Lock all affected products in deterministic ascending product_id order
  FOR v_req IN
    SELECT DISTINCT si.product_id
    FROM jsonb_array_elements(p_items) AS elem
    JOIN public.sale_items si
      ON si.id = (elem->>'sale_item_id')::uuid
     AND si.sale_id = p_sale_id
     AND si.business_id = v_business_id
    ORDER BY si.product_id ASC
  LOOP
    PERFORM 1
    FROM public.products
    WHERE id = v_req.product_id
      AND business_id = v_business_id
    FOR UPDATE;
  END LOOP;

  INSERT INTO public.sale_returns (
    business_id, sale_id, return_number, total_refund_amount, reason
  )
  VALUES (
    v_business_id, p_sale_id, btrim(p_return_number), 0, p_reason
  )
  RETURNING id INTO v_return_id;

  FOR v_req IN
    SELECT
      (elem->>'sale_item_id')::uuid AS sale_item_id,
      SUM((elem->>'quantity')::numeric(12, 3)) AS return_qty
    FROM jsonb_array_elements(p_items) AS elem
    GROUP BY (elem->>'sale_item_id')::uuid
    ORDER BY (elem->>'sale_item_id')::uuid ASC
  LOOP
    SELECT id, product_id, quantity, returned_quantity, line_total
    INTO v_sitem
    FROM public.sale_items
    WHERE id = v_req.sale_item_id
      AND sale_id = p_sale_id
      AND business_id = v_business_id
    FOR UPDATE;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Sale item % not found', v_req.sale_item_id;
    END IF;

    IF v_sitem.returned_quantity + v_req.return_qty > v_sitem.quantity THEN
      RAISE EXCEPTION 'Return quantity exceeds sold quantity for item %', v_req.sale_item_id;
    END IF;

    v_effective_item_total := COALESCE((v_alloc_map->>v_sitem.id::text)::numeric(12, 2), 0);

    SELECT COALESCE(SUM(refund_amount), 0)
    INTO v_item_already_refunded
    FROM public.sale_return_items
    WHERE sale_item_id = v_sitem.id
      AND business_id = v_business_id;

    v_remaining_refundable := GREATEST(v_effective_item_total - v_item_already_refunded, 0);

    IF v_sitem.returned_quantity + v_req.return_qty = v_sitem.quantity THEN
      v_item_refund := v_remaining_refundable;
    ELSE
      v_item_refund := LEAST(
        round((v_req.return_qty / v_sitem.quantity) * v_effective_item_total, 2),
        v_remaining_refundable
      );
    END IF;

    -- Deterministic residual-cent cap so cumulative refunds never exceed collected amount
    v_item_refund := LEAST(v_item_refund, GREATEST(v_remaining_sale_refundable - v_total_refund, 0));
    v_total_refund := v_total_refund + v_item_refund;

    INSERT INTO public.sale_return_items (
      business_id, sale_id, sale_return_id, sale_item_id, quantity, refund_amount
    )
    VALUES (
      v_business_id, p_sale_id, v_return_id, v_sitem.id, v_req.return_qty, v_item_refund
    );

    UPDATE public.sale_items
    SET returned_quantity = returned_quantity + v_req.return_qty
    WHERE id = v_sitem.id
      AND business_id = v_business_id;

    SELECT id, current_stock
    INTO v_product
    FROM public.products
    WHERE id = v_sitem.product_id
      AND business_id = v_business_id;

    v_new_stock := v_product.current_stock + v_req.return_qty;

    UPDATE public.products
    SET current_stock = v_new_stock
    WHERE id = v_product.id
      AND business_id = v_business_id;

    INSERT INTO public.stock_movements (
      business_id, product_id, movement_type, quantity_delta, balance_after, reference_type, reference_id
    )
    VALUES (
      v_business_id, v_product.id, 'sale_return', v_req.return_qty, v_new_stock, 'sale_return', v_return_id
    );
  END LOOP;

  UPDATE public.sale_returns
  SET total_refund_amount = v_total_refund
  WHERE id = v_return_id
    AND business_id = v_business_id;

  INSERT INTO public.payments (
    business_id, sale_id, sale_return_id, payment_type, method, amount, status
  )
  VALUES (
    v_business_id, p_sale_id, v_return_id, 'refund', p_refund_method, v_total_refund, 'recorded'
  );

  SELECT COUNT(*)
  INTO v_unreturned_count
  FROM public.sale_items
  WHERE sale_id = p_sale_id
    AND business_id = v_business_id
    AND returned_quantity < quantity;

  UPDATE public.sales
  SET status = CASE WHEN v_unreturned_count = 0 THEN 'returned' ELSE 'partially_returned' END
  WHERE id = p_sale_id
    AND business_id = v_business_id;

  RETURN v_return_id;
END;
$$;

REVOKE ALL ON FUNCTION public.create_sale_return(uuid, text, jsonb, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_sale_return(uuid, text, jsonb, text, text) TO authenticated;

-- ---------------------------------------------------------------------------
-- 5. cancel_sale (Allowed for archived businesses for historical obligations)
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.cancel_sale(
  p_sale_id uuid,
  p_return_number text,
  p_refund_method text,
  p_reason text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_business_id uuid;
  v_sale record;
  v_collected numeric(12, 2);
  v_return_id uuid;
  v_sitem record;
  v_product record;
  v_new_stock numeric(12, 3);
  v_effective_item_total numeric(12, 2);
  v_running_refund numeric(12, 2) := 0;
  v_item_count integer;
  v_idx integer := 0;
  v_item_refund numeric(12, 2);
  v_req record;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  IF p_sale_id IS NULL THEN
    RAISE EXCEPTION 'Sale ID is required';
  END IF;

  IF p_return_number IS NULL OR btrim(p_return_number) = '' THEN
    RAISE EXCEPTION 'Return number is required';
  END IF;

  IF p_refund_method IS NULL OR p_refund_method NOT IN ('cash', 'upi', 'card', 'other') THEN
    RAISE EXCEPTION 'Invalid refund method: %', p_refund_method;
  END IF;

  SELECT id INTO v_business_id
  FROM public.businesses
  WHERE owner_id = v_uid
  LIMIT 1;

  IF v_business_id IS NULL THEN
    RAISE EXCEPTION 'Business not found for authenticated user';
  END IF;

  SELECT id, status, subtotal, total_amount
  INTO v_sale
  FROM public.sales
  WHERE id = p_sale_id
    AND business_id = v_business_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Sale not found';
  END IF;

  IF v_sale.status <> 'completed' THEN
    RAISE EXCEPTION 'Only completed sales without prior returns can be cancelled (current status: %)', v_sale.status;
  END IF;

  -- Lock all affected products in deterministic ascending product_id order
  FOR v_req IN
    SELECT DISTINCT product_id
    FROM public.sale_items
    WHERE sale_id = p_sale_id
      AND business_id = v_business_id
    ORDER BY product_id ASC
  LOOP
    PERFORM 1
    FROM public.products
    WHERE id = v_req.product_id
      AND business_id = v_business_id
    FOR UPDATE;
  END LOOP;

  SELECT COALESCE(SUM(amount), 0)
  INTO v_collected
  FROM public.payments
  WHERE sale_id = p_sale_id
    AND business_id = v_business_id
    AND payment_type = 'payment'
    AND status = 'recorded';

  INSERT INTO public.sale_returns (
    business_id, sale_id, return_number, total_refund_amount, reason
  )
  VALUES (
    v_business_id, p_sale_id, btrim(p_return_number), v_collected, COALESCE(p_reason, 'Sale cancelled')
  )
  RETURNING id INTO v_return_id;

  SELECT COUNT(*) INTO v_item_count
  FROM public.sale_items
  WHERE sale_id = p_sale_id AND business_id = v_business_id;

  FOR v_sitem IN
    SELECT id, product_id, quantity, line_total
    FROM public.sale_items
    WHERE sale_id = p_sale_id
      AND business_id = v_business_id
    ORDER BY id ASC
    FOR UPDATE
  LOOP
    v_idx := v_idx + 1;

    IF v_idx = v_item_count THEN
      v_item_refund := GREATEST(v_collected - v_running_refund, 0);
    ELSIF v_sale.subtotal > 0 THEN
      v_effective_item_total := round(v_sitem.line_total * (v_sale.total_amount / v_sale.subtotal), 2);
      v_item_refund := LEAST(v_effective_item_total, GREATEST(v_collected - v_running_refund, 0));
    ELSE
      v_item_refund := 0;
    END IF;

    v_running_refund := v_running_refund + v_item_refund;

    INSERT INTO public.sale_return_items (
      business_id, sale_id, sale_return_id, sale_item_id, quantity, refund_amount
    )
    VALUES (
      v_business_id, p_sale_id, v_return_id, v_sitem.id, v_sitem.quantity, v_item_refund
    );

    UPDATE public.sale_items
    SET returned_quantity = quantity
    WHERE id = v_sitem.id
      AND business_id = v_business_id;

    SELECT id, current_stock
    INTO v_product
    FROM public.products
    WHERE id = v_sitem.product_id
      AND business_id = v_business_id;

    v_new_stock := v_product.current_stock + v_sitem.quantity;

    UPDATE public.products
    SET current_stock = v_new_stock
    WHERE id = v_product.id
      AND business_id = v_business_id;

    INSERT INTO public.stock_movements (
      business_id, product_id, movement_type, quantity_delta, balance_after, reference_type, reference_id
    )
    VALUES (
      v_business_id, v_product.id, 'sale_cancel', v_sitem.quantity, v_new_stock, 'sale_return', v_return_id
    );
  END LOOP;

  INSERT INTO public.payments (
    business_id, sale_id, sale_return_id, payment_type, method, amount, status
  )
  VALUES (
    v_business_id, p_sale_id, v_return_id, 'refund', p_refund_method, v_collected, 'recorded'
  );

  UPDATE public.sales
  SET status = 'cancelled'
  WHERE id = p_sale_id
    AND business_id = v_business_id;

  RETURN v_return_id;
END;
$$;

REVOKE ALL ON FUNCTION public.cancel_sale(uuid, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.cancel_sale(uuid, text, text, text) TO authenticated;

-- ---------------------------------------------------------------------------
-- 6. cancel_purchase (Allowed for archived businesses for historical obligations)
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.cancel_purchase(
  p_purchase_id uuid
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_business_id uuid;
  v_status text;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  IF p_purchase_id IS NULL THEN
    RAISE EXCEPTION 'Purchase ID is required';
  END IF;

  SELECT id INTO v_business_id
  FROM public.businesses
  WHERE owner_id = v_uid
  LIMIT 1;

  IF v_business_id IS NULL THEN
    RAISE EXCEPTION 'Business not found for authenticated user';
  END IF;

  SELECT status INTO v_status
  FROM public.purchases
  WHERE id = p_purchase_id
    AND business_id = v_business_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Purchase not found';
  END IF;

  IF v_status NOT IN ('ordered', 'partially_received') THEN
    RAISE EXCEPTION 'Cannot cancel purchase in status %', v_status;
  END IF;

  UPDATE public.purchases
  SET status = 'cancelled'
  WHERE id = p_purchase_id
    AND business_id = v_business_id;
END;
$$;

REVOKE ALL ON FUNCTION public.cancel_purchase(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.cancel_purchase(uuid) TO authenticated;

-- ---------------------------------------------------------------------------
-- 7. adjust_stock (Active business required)
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.adjust_stock(
  p_product_id uuid,
  p_quantity_delta numeric,
  p_notes text DEFAULT NULL
)
RETURNS numeric
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_business_id uuid;
  v_is_active boolean;
  v_product record;
  v_delta numeric(12, 3);
  v_new_stock numeric(12, 3);
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  IF p_product_id IS NULL THEN
    RAISE EXCEPTION 'Product ID is required';
  END IF;

  IF p_quantity_delta IS NULL OR ABS(p_quantity_delta) > 999999999.999 THEN
    RAISE EXCEPTION 'Adjustment delta is null or out of numeric(12,3) range';
  END IF;

  v_delta := round(p_quantity_delta, 3);
  IF v_delta = 0 THEN
    RAISE EXCEPTION 'Adjustment delta must be non-zero at 3 decimal places';
  END IF;

  SELECT id, is_active INTO v_business_id, v_is_active
  FROM public.businesses
  WHERE owner_id = v_uid
  LIMIT 1;

  IF v_business_id IS NULL THEN
    RAISE EXCEPTION 'Business not found for authenticated user';
  END IF;

  IF NOT v_is_active THEN
    RAISE EXCEPTION 'Business is archived; stock adjustments are not permitted';
  END IF;

  SELECT id, current_stock
  INTO v_product
  FROM public.products
  WHERE id = p_product_id
    AND business_id = v_business_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Product not found';
  END IF;

  v_new_stock := v_product.current_stock + v_delta;

  IF v_new_stock < 0 THEN
    RAISE EXCEPTION 'Adjustment would result in negative stock (%)', v_new_stock;
  END IF;

  UPDATE public.products
  SET current_stock = v_new_stock
  WHERE id = v_product.id
    AND business_id = v_business_id;

  INSERT INTO public.stock_movements (
    business_id, product_id, movement_type, quantity_delta, balance_after, reference_type, notes
  )
  VALUES (
    v_business_id, v_product.id, 'adjustment', v_delta, v_new_stock, 'manual', p_notes
  );

  RETURN v_new_stock;
END;
$$;

REVOKE ALL ON FUNCTION public.adjust_stock(uuid, numeric, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.adjust_stock(uuid, numeric, text) TO authenticated;

-- ---------------------------------------------------------------------------
-- 8. record_opening_stock (Active business required)
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.record_opening_stock(
  p_product_id uuid,
  p_opening_stock numeric,
  p_notes text DEFAULT NULL
)
RETURNS numeric
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_business_id uuid;
  v_is_active boolean;
  v_product record;
  v_opening numeric(12, 3);
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  IF p_product_id IS NULL THEN
    RAISE EXCEPTION 'Product ID is required';
  END IF;

  IF p_opening_stock IS NULL OR p_opening_stock > 999999999.999 THEN
    RAISE EXCEPTION 'Opening stock is null or out of numeric(12,3) range';
  END IF;

  v_opening := round(p_opening_stock, 3);
  IF v_opening <= 0 THEN
    RAISE EXCEPTION 'Opening stock must be positive at 3 decimal places';
  END IF;

  SELECT id, is_active INTO v_business_id, v_is_active
  FROM public.businesses
  WHERE owner_id = v_uid
  LIMIT 1;

  IF v_business_id IS NULL THEN
    RAISE EXCEPTION 'Business not found for authenticated user';
  END IF;

  IF NOT v_is_active THEN
    RAISE EXCEPTION 'Business is archived; recording opening stock is not permitted';
  END IF;

  SELECT id, current_stock
  INTO v_product
  FROM public.products
  WHERE id = p_product_id
    AND business_id = v_business_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Product not found';
  END IF;

  IF v_product.current_stock <> 0 THEN
    RAISE EXCEPTION 'Opening stock can only be recorded when current_stock is 0';
  END IF;

  PERFORM 1
  FROM public.stock_movements
  WHERE business_id = v_business_id
    AND product_id = p_product_id
  LIMIT 1;

  IF FOUND THEN
    RAISE EXCEPTION 'Opening stock cannot be recorded after stock movements already exist for this product';
  END IF;

  UPDATE public.products
  SET current_stock = v_opening
  WHERE id = v_product.id
    AND business_id = v_business_id;

  INSERT INTO public.stock_movements (
    business_id, product_id, movement_type, quantity_delta, balance_after, reference_type, notes
  )
  VALUES (
    v_business_id, v_product.id, 'opening', v_opening, v_opening, 'manual', COALESCE(p_notes, 'Opening stock')
  );

  RETURN v_opening;
END;
$$;

REVOKE ALL ON FUNCTION public.record_opening_stock(uuid, numeric, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.record_opening_stock(uuid, numeric, text) TO authenticated;
