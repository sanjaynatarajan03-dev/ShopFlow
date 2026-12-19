import { classifyProduct, saveCategoryCorrection } from './categoryClassifier';

function assert(condition: boolean, message: string) {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

export function runCategoryClassifierTests() {
  // 1. Recognised brand and product
  const r1 = classifyProduct('Aashirvaad Shudh Chakki Atta 5kg');
  assert(
    r1.categoryName === 'Groceries' && r1.subcategory === 'Flour & Staples',
    'Atta -> Groceries',
  );
  assert(r1.confidence === 'high', 'Atta confidence high');

  // 2. Product name with extra spaces
  const r2 = classifyProduct('   Tata   Tea   Gold   500g   ');
  assert(
    r2.categoryName === 'Beverages' && r2.subcategory === 'Tea & Coffee',
    'Extra spaces -> Beverages',
  );

  // 3. Different capitalisation
  const r3 = classifyProduct('AMUL TAAZA MILK 1L');
  assert(r3.categoryName === 'Dairy' && r3.subcategory === 'Milk & Milk Products', 'Caps -> Dairy');

  // 4. Product name containing punctuation
  const r4 = classifyProduct('Cadbury Dairy-Milk (50g)!');
  assert(r4.categoryName === 'Snacks', 'Dairy Milk chocolate -> Snacks');

  // 5. Similar keywords belonging to different categories
  const r5 = classifyProduct('Nivea Milk Face Wash 100ml');
  assert(r5.categoryName === 'Personal Care', 'Milk face wash -> Personal Care');

  // 6. Unknown products -> Low confidence Unclassified
  const r6 = classifyProduct('Xyzzy Mystery Item 99');
  assert(r6.categoryName === 'Unclassified' && r6.confidence === 'low', 'Unknown -> Unclassified');

  // 7. Medium confidence produce
  const r7 = classifyProduct('Fresh Apple 1kg');
  assert(
    r7.categoryName === 'Fruits & Vegetables' && r7.confidence === 'medium',
    'Apple -> Medium',
  );

  // 8 & 9. Manual category correction & business-specific isolation
  saveCategoryCorrection('biz-A', 'Special Herbal Powder', 'cat-personal-care', 'Skin Care');
  const r8A = classifyProduct('Special Herbal Powder', 'biz-A');
  const r8B = classifyProduct('Special Herbal Powder', 'biz-B');
  assert(
    r8A.categoryName === 'Personal Care' && r8A.confidence === 'high',
    'biz-A uses correction',
  );
  assert(r8B.categoryName === 'Unclassified' && r8B.confidence === 'low', 'biz-B isolated');
}
