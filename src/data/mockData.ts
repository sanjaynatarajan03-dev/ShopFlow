export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(amount);
}

export interface MockProduct {
  id: string;
  name: string;
  sku: string;
  categoryId: string;
  sellingPrice: number;
  purchasePrice: number;
  currentStock: number;
  reorderThreshold: number;
  unit: string;
}

export interface MockCategory {
  id: string;
  name: string;
  description: string;
}

export const INITIAL_CATEGORIES: MockCategory[] = [
  { id: 'cat-1', name: 'Staples & Grains', description: 'Rice, atta, pulses, and daily cooking essentials.' },
  { id: 'cat-2', name: 'Beverages & Snacks', description: 'Tea, coffee, biscuits, and packaged snacks.' },
  { id: 'cat-3', name: 'Personal Care', description: 'Soaps, shampoos, toothpaste, and hygiene items.' },
  { id: 'cat-4', name: 'Dairy & Bakery', description: 'Milk, paneer, butter, bread, and curd.' },
];

export const INITIAL_PRODUCTS: MockProduct[] = [
  {
    id: 'PRD-1001',
    name: 'Aashirvaad Shudh Chakki Atta (5 kg)',
    sku: 'ATTA-5KG',
    categoryId: 'cat-1',
    sellingPrice: 285,
    purchasePrice: 248,
    currentStock: 42,
    reorderThreshold: 15,
    unit: 'bag',
  },
  {
    id: 'PRD-1002',
    name: 'Tata Tea Gold (500 g)',
    sku: 'TEA-500G',
    categoryId: 'cat-2',
    sellingPrice: 295,
    purchasePrice: 255,
    currentStock: 8,
    reorderThreshold: 12,
    unit: 'pack',
  },
  {
    id: 'PRD-1003',
    name: 'Fortune Sunlite Refined Sunflower Oil (1 L)',
    sku: 'OIL-1L',
    categoryId: 'cat-1',
    sellingPrice: 145,
    purchasePrice: 126,
    currentStock: 6,
    reorderThreshold: 15,
    unit: 'pouch',
  },
  {
    id: 'PRD-1004',
    name: 'Amul Taaza Toned Milk (1 L)',
    sku: 'MILK-1L',
    categoryId: 'cat-4',
    sellingPrice: 54,
    purchasePrice: 49,
    currentStock: 30,
    reorderThreshold: 10,
    unit: 'carton',
  },
  {
    id: 'PRD-1005',
    name: 'Dettol Original Soap (4 x 125 g)',
    sku: 'SOAP-DET4',
    categoryId: 'cat-3',
    sellingPrice: 168,
    purchasePrice: 142,
    currentStock: 4,
    reorderThreshold: 10,
    unit: 'pack',
  },
];

export const DASHBOARD_SALES_CHART = [
  { day: 'Mon', sales: 14200 },
  { day: 'Tue', sales: 18500 },
  { day: 'Wed', sales: 16100 },
  { day: 'Thu', sales: 21400 },
  { day: 'Fri', sales: 24800 },
  { day: 'Sat', sales: 31200 },
  { day: 'Sun', sales: 27600 },
];
