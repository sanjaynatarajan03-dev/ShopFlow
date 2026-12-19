import { supabase } from '@/lib/supabase/client';
import type { Database } from '@/types/database.types';

export type CategoryRow = Database['public']['Tables']['categories']['Row'];

export interface CategoryWithCount extends CategoryRow {
  productCount: number;
}

export interface CreateCategoryInput {
  businessId: string;
  name: string;
  description?: string;
}

export interface UpdateCategoryInput {
  id: string;
  name: string;
  description?: string;
}

function mapCategoryError(error: { code?: string; message: string }): Error {
  if (error.code === '23505') {
    return new Error('A category with this name already exists.');
  }
  return new Error(error.message);
}

/**
 * Fetches all categories for the authenticated user's business along with
 * the count of active products associated with each category.
 */
export async function fetchCategories(): Promise<CategoryWithCount[]> {
  const [{ data: categories, error: catError }, { data: products, error: prodError }] =
    await Promise.all([
      supabase.from('categories').select('*').order('name', { ascending: true }),
      supabase.from('products').select('category_id').eq('is_active', true),
    ]);

  if (catError) {
    throw new Error(catError.message);
  }
  if (prodError) {
    throw new Error(prodError.message);
  }

  const countMap = new Map<string, number>();
  for (const product of products ?? []) {
    if (product.category_id) {
      countMap.set(product.category_id, (countMap.get(product.category_id) ?? 0) + 1);
    }
  }

  return (categories ?? []).map((category) => ({
    ...category,
    productCount: countMap.get(category.id) ?? 0,
  }));
}

/**
 * Creates a new category.
 */
export async function createCategory(input: CreateCategoryInput): Promise<CategoryRow> {
  const { data, error } = await supabase
    .from('categories')
    .insert({
      business_id: input.businessId,
      name: input.name.trim(),
      description: input.description?.trim() || null,
    })
    .select('*')
    .single();

  if (error) {
    throw mapCategoryError(error);
  }

  return data;
}

/**
 * Updates an existing category.
 */
export async function updateCategory(input: UpdateCategoryInput): Promise<CategoryRow> {
  const { data, error } = await supabase
    .from('categories')
    .update({
      name: input.name.trim(),
      description: input.description?.trim() || null,
    })
    .eq('id', input.id)
    .select('*')
    .single();

  if (error) {
    throw mapCategoryError(error);
  }

  return data;
}

/**
 * Deletes a category. Associated products are preserved with `category_id` set to NULL
 * by the database foreign key constraint (`ON DELETE SET NULL`).
 */
export async function deleteCategory(id: string): Promise<void> {
  const { error } = await supabase.from('categories').delete().eq('id', id);

  if (error) {
    throw new Error(error.message);
  }
}
