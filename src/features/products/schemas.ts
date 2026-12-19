import { z } from 'zod';

export const addProductSchema = z.object({
  name: z.string().trim().min(1, 'Product name is required').max(200, 'Product name is too long'),
  sku: z.string().trim().max(100, 'Product ID / SKU is too long').optional().or(z.literal('')),
  sellingPrice: z.coerce
    .number({ invalid_type_error: 'Selling price must be a number' })
    .min(0, 'Selling price cannot be negative'),
  purchasePrice: z.coerce
    .number({ invalid_type_error: 'Cost price must be a number' })
    .min(0, 'Cost price cannot be negative'),
  openingStock: z.coerce
    .number({ invalid_type_error: 'Stock quantity must be a number' })
    .min(0, 'Stock quantity cannot be negative'),
});

export type AddProductFormValues = z.infer<typeof addProductSchema>;

export const editProductSchema = z.object({
  name: z.string().trim().min(1, 'Product name is required').max(200, 'Product name is too long'),
  sku: z.string().trim().max(100, 'Product ID / SKU is too long').optional().or(z.literal('')),
  sellingPrice: z.coerce
    .number({ invalid_type_error: 'Selling price must be a number' })
    .min(0, 'Selling price cannot be negative'),
  purchasePrice: z.coerce
    .number({ invalid_type_error: 'Cost price must be a number' })
    .min(0, 'Cost price cannot be negative'),
});

export type EditProductFormValues = z.infer<typeof editProductSchema>;
