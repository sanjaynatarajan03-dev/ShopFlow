import { supabase } from '@/lib/supabase/client';
import type { Database } from '@/types/database.types';

export type ProductRow = Database['public']['Tables']['products']['Row'];

export interface CreateProductInput {
  businessId: string;
  name: string;
  sku?: string;
  sellingPrice: number;
  purchasePrice: number;
  openingStock: number;
}

export interface UpdateProductInput {
  id: string;
  name: string;
  sku?: string;
  sellingPrice: number;
  purchasePrice: number;
}

function mapProductError(error: { code?: string; message: string }): Error {
  if (error.code === '23505') {
    return new Error('A product with this Product ID / SKU already exists.');
  }
  return new Error(error.message);
}

/**
 * Fetches all active products for the authenticated user's business.
 */
export async function fetchProducts(): Promise<ProductRow[]> {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('is_active', true)
    .order('name', { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return data ?? [];
}

/**
 * Creates a new product and records opening stock via the transactional RPC.
 * Never directly mutates `current_stock`.
 */
export async function createProduct(input: CreateProductInput): Promise<ProductRow> {
  const trimmedSku = input.sku?.trim() || null;

  const { data, error } = await supabase
    .from('products')
    .insert({
      business_id: input.businessId,
      name: input.name.trim(),
      sku: trimmedSku,
      selling_price: input.sellingPrice,
      purchase_price: input.purchasePrice,
    })
    .select('*')
    .single();

  if (error) {
    throw mapProductError(error);
  }

  if (input.openingStock > 0) {
    const { error: stockError } = await supabase.rpc('record_opening_stock', {
      p_product_id: data.id,
      p_opening_stock: input.openingStock,
      p_notes: 'Opening stock recorded on product creation',
    });

    if (stockError) {
      throw new Error(
        `Product created, but opening stock could not be recorded: ${stockError.message}`,
      );
    }
  }

  return data;
}

/**
 * Updates editable product fields. Stock quantity is not directly editable.
 */
export async function updateProduct(input: UpdateProductInput): Promise<ProductRow> {
  const trimmedSku = input.sku?.trim() || null;

  const { data, error } = await supabase
    .from('products')
    .update({
      name: input.name.trim(),
      sku: trimmedSku,
      selling_price: input.sellingPrice,
      purchase_price: input.purchasePrice,
    })
    .eq('id', input.id)
    .select('*')
    .single();

  if (error) {
    throw mapProductError(error);
  }

  return data;
}

/**
 * Soft-deletes (archives) a product by setting `is_active` to false.
 */
export async function archiveProduct(id: string): Promise<void> {
  const { error } = await supabase
    .from('products')
    .update({ is_active: false })
    .eq('id', id);

  if (error) {
    throw new Error(error.message);
  }
}
