export type ClassificationConfidence = 'high' | 'medium' | 'low';

export interface SystemCategory {
  id: string;
  name: string;
  subcategories: string[];
}

export const SYSTEM_CATEGORIES: SystemCategory[] = [
  {
    id: 'cat-groceries',
    name: 'Groceries',
    subcategories: ['Flour & Staples', 'Rice & Grains', 'Pulses & Lentils', 'Oils & Spices'],
  },
  {
    id: 'cat-beverages',
    name: 'Beverages',
    subcategories: ['Tea & Coffee', 'Soft Drinks & Juices'],
  },
  { id: 'cat-dairy', name: 'Dairy', subcategories: ['Milk & Milk Products'] },
  {
    id: 'cat-personal-care',
    name: 'Personal Care',
    subcategories: ['Skin Care', 'Hair Care', 'Oral & Hygiene'],
  },
  {
    id: 'cat-household',
    name: 'Household Essentials',
    subcategories: ['Cleaning Products', 'Laundry & Home'],
  },
  {
    id: 'cat-snacks',
    name: 'Snacks',
    subcategories: ['Biscuits & Chips', 'Chocolates & Confectionery'],
  },
  { id: 'cat-produce', name: 'Fruits & Vegetables', subcategories: ['Fresh Produce'] },
  { id: 'cat-unclassified', name: 'Unclassified', subcategories: ['General'] },
];

export interface ClassificationResult {
  categoryId: string;
  categoryName: string;
  subcategory: string;
  confidence: ClassificationConfidence;
  matchedBy: string;
}

interface ClassificationRule {
  categoryId: string;
  subcategory: string;
  confidence: ClassificationConfidence;
  /** Specific phrases/brands checked before broad keywords */
  exactPhrases: string[];
  keywords: string[];
}

const CLASSIFICATION_RULES: ClassificationRule[] = [
  // Specific multi-word disambiguation rules first (e.g. Dairy Milk chocolate -> Snacks, Milk face wash -> Personal Care)
  {
    categoryId: 'cat-snacks',
    subcategory: 'Chocolates & Confectionery',
    confidence: 'high',
    exactPhrases: ['dairy milk', 'cadbury dairy milk', 'kitkat', 'five star', 'munch', 'perk'],
    keywords: ['chocolate', 'chocolates', 'candy', 'toffee'],
  },
  {
    categoryId: 'cat-personal-care',
    subcategory: 'Skin Care',
    confidence: 'high',
    exactPhrases: [
      'milk face wash',
      'milk lotion',
      'body lotion',
      'face wash',
      'fair & lovely',
      'nivea',
    ],
    keywords: ['lotion', 'cream', 'moisturizer', 'sunscreen'],
  },
  {
    categoryId: 'cat-personal-care',
    subcategory: 'Hair Care',
    confidence: 'high',
    exactPhrases: ['head & shoulders', 'clinic plus', 'pantene', 'sunsilk', 'dove shampoo'],
    keywords: ['shampoo', 'conditioner', 'hair oil'],
  },
  {
    categoryId: 'cat-personal-care',
    subcategory: 'Oral & Hygiene',
    confidence: 'high',
    exactPhrases: ['colgate', 'pepsodent', 'close up', 'dettol', 'lifebuoy', 'lux', 'santoor'],
    keywords: ['soap', 'toothpaste', 'toothbrush', 'sanitizer', 'handwash'],
  },
  {
    categoryId: 'cat-dairy',
    subcategory: 'Milk & Milk Products',
    confidence: 'high',
    exactPhrases: ['amul taaza', 'amul gold', 'amul butter', 'mother dairy', 'amul paneer'],
    keywords: ['milk', 'curd', 'dahi', 'paneer', 'butter', 'cheese', 'ghee', 'buttermilk', 'lassi'],
  },
  {
    categoryId: 'cat-beverages',
    subcategory: 'Tea & Coffee',
    confidence: 'high',
    exactPhrases: ['tata tea', 'red label', 'taj mahal', 'nescafe', 'bru coffee'],
    keywords: ['tea', 'chai', 'coffee'],
  },
  {
    categoryId: 'cat-beverages',
    subcategory: 'Soft Drinks & Juices',
    confidence: 'high',
    exactPhrases: [
      'coca cola',
      'pepsi',
      'sprite',
      'thums up',
      'tropicana',
      'real juice',
      'frooti',
      'maaza',
    ],
    keywords: ['juice', 'soda', 'cola', 'soft drink', 'lemonade'],
  },
  {
    categoryId: 'cat-groceries',
    subcategory: 'Flour & Staples',
    confidence: 'high',
    exactPhrases: ['aashirvaad', 'shudh chakki', 'pillsbury chakki'],
    keywords: ['atta', 'flour', 'maida', 'besan', 'suji', 'rava'],
  },
  {
    categoryId: 'cat-groceries',
    subcategory: 'Rice & Grains',
    confidence: 'high',
    exactPhrases: ['india gate', 'daawat basmati', 'kohinoor basmati'],
    keywords: ['rice', 'basmati', 'poha', 'oats', 'wheat', 'grain', 'grains'],
  },
  {
    categoryId: 'cat-groceries',
    subcategory: 'Pulses & Lentils',
    confidence: 'high',
    exactPhrases: ['toor dal', 'moong dal', 'masoor dal', 'chana dal', 'urad dal'],
    keywords: ['dal', 'pulses', 'lentils', 'rajma', 'chana'],
  },
  {
    categoryId: 'cat-groceries',
    subcategory: 'Oils & Spices',
    confidence: 'high',
    exactPhrases: ['fortune sunlite', 'saffola gold', 'tata salt', 'everest masala', 'mdh'],
    keywords: [
      'oil',
      'sunflower oil',
      'mustard oil',
      'salt',
      'sugar',
      'masala',
      'turmeric',
      'chilli',
    ],
  },
  {
    categoryId: 'cat-household',
    subcategory: 'Cleaning Products',
    confidence: 'high',
    exactPhrases: ['harpic', 'lizol', 'vim', 'surf excel', 'ariel', 'tide', 'rin'],
    keywords: ['detergent', 'floor cleaner', 'dishwash', 'bleach', 'phenyl', 'cleaner'],
  },
  {
    categoryId: 'cat-snacks',
    subcategory: 'Biscuits & Chips',
    confidence: 'high',
    exactPhrases: ['parle g', 'britannia', 'good day', 'marie gold', 'lays', 'kurkure', 'haldiram'],
    keywords: ['biscuit', 'biscuits', 'chips', 'namkeen', 'wafer', 'cookies', 'snack'],
  },
  {
    categoryId: 'cat-produce',
    subcategory: 'Fresh Produce',
    confidence: 'medium',
    exactPhrases: ['fresh apple', 'shimla apple', 'red onion'],
    keywords: ['apple', 'banana', 'tomato', 'potato', 'onion', 'mango', 'orange', 'lemon'],
  },
];

// Business-isolated in-memory correction store
const businessCorrections = new Map<
  string,
  Map<string, { categoryId: string; subcategory: string }>
>();

export function normalizeProductName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function saveCategoryCorrection(
  businessId: string,
  productName: string,
  categoryId: string,
  subcategory = 'General',
): void {
  const normalized = normalizeProductName(productName);
  if (!normalized || !businessId) return;
  let store = businessCorrections.get(businessId);
  if (!store) {
    store = new Map();
    businessCorrections.set(businessId, store);
  }
  store.set(normalized, { categoryId, subcategory });
}

export function getCategoryNameById(categoryId: string): string {
  return SYSTEM_CATEGORIES.find((c) => c.id === categoryId)?.name ?? 'Unclassified';
}

export function classifyProduct(productName: string, businessId = 'default'): ClassificationResult {
  const normalized = normalizeProductName(productName);
  if (!normalized) {
    return {
      categoryId: 'cat-unclassified',
      categoryName: 'Unclassified',
      subcategory: 'General',
      confidence: 'low',
      matchedBy: 'empty',
    };
  }

  // 1. Check business-specific user corrections first
  const correction = businessCorrections.get(businessId)?.get(normalized);
  if (correction) {
    return {
      categoryId: correction.categoryId,
      categoryName: getCategoryNameById(correction.categoryId),
      subcategory: correction.subcategory,
      confidence: 'high',
      matchedBy: 'business_correction',
    };
  }

  // 2. Check exact phrases / known brand+product combinations
  for (const rule of CLASSIFICATION_RULES) {
    for (const phrase of rule.exactPhrases) {
      if (normalized.includes(phrase)) {
        return {
          categoryId: rule.categoryId,
          categoryName: getCategoryNameById(rule.categoryId),
          subcategory: rule.subcategory,
          confidence: rule.confidence,
          matchedBy: `phrase:${phrase}`,
        };
      }
    }
  }

  // 3. Check word-boundary keywords
  const tokens = new Set(normalized.split(' '));
  for (const rule of CLASSIFICATION_RULES) {
    for (const kw of rule.keywords) {
      if (kw.includes(' ')) {
        if (normalized.includes(kw)) {
          return {
            categoryId: rule.categoryId,
            categoryName: getCategoryNameById(rule.categoryId),
            subcategory: rule.subcategory,
            confidence: rule.confidence,
            matchedBy: `keyword:${kw}`,
          };
        }
      } else if (tokens.has(kw)) {
        return {
          categoryId: rule.categoryId,
          categoryName: getCategoryNameById(rule.categoryId),
          subcategory: rule.subcategory,
          confidence: rule.confidence,
          matchedBy: `keyword:${kw}`,
        };
      }
    }
  }

  // 4. Low confidence fallback
  return {
    categoryId: 'cat-unclassified',
    categoryName: 'Unclassified',
    subcategory: 'General',
    confidence: 'low',
    matchedBy: 'none',
  };
}
