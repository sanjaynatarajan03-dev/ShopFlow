import type { MockProduct } from '@/data/mockData';

export type InsightType = 'Opportunity' | 'Warning' | 'Observation';

export interface BusinessInsight {
  id: string;
  type: InsightType;
  title: string;
  metric: string;
  explanation: string;
  recommendation: string;
}

export interface ProductPerformanceRow {
  product: MockProduct;
  unitsSold: number;
  netSales: number;
  cogs: number;
  grossProfit: number;
  marginPercent: number;
}

export function generateBusinessInsights(
  productRows: ProductPerformanceRow[],
  operatingExpenses: number,
  netSales: number,
): BusinessInsight[] {
  const insights: BusinessInsight[] = [];

  // 1. Low product margin (< 12%)
  const lowMarginProducts = productRows.filter((r) => r.unitsSold > 0 && r.marginPercent < 12);
  if (lowMarginProducts.length > 0) {
    const lowest = [...lowMarginProducts].sort((a, b) => a.marginPercent - b.marginPercent)[0];
    insights.push({
      id: 'ins-low-margin',
      type: 'Warning',
      title: `Low margin on ${lowest.product.name}`,
      metric: `${lowest.marginPercent.toFixed(1)}% gross margin`,
      explanation: `${lowMarginProducts.length} active product(s) are generating below 12% gross margin.`,
      recommendation: 'Review supplier purchase cost and selling price.',
    });
  }

  // 2. High-performing profit contributor
  const topProfit = [...productRows].sort((a, b) => b.grossProfit - a.grossProfit)[0];
  if (topProfit && topProfit.grossProfit > 0) {
    insights.push({
      id: 'ins-top-profit',
      type: 'Opportunity',
      title: `Top profit driver: ${topProfit.product.name}`,
      metric: `${topProfit.marginPercent.toFixed(1)}% margin · ${topProfit.unitsSold} units`,
      explanation:
        'This product contributes the highest total gross profit in the selected period.',
      recommendation: 'Ensure consistent stock availability to avoid missed sales.',
    });
  }

  // 3. Low-stock warning
  const lowStock = productRows.filter((r) => r.product.currentStock <= r.product.reorderThreshold);
  if (lowStock.length > 0) {
    insights.push({
      id: 'ins-low-stock',
      type: 'Warning',
      title: `${lowStock.length} product(s) at or below reorder level`,
      metric: `${lowStock[0].product.name} (${lowStock[0].product.currentStock} ${lowStock[0].product.unit})`,
      explanation: 'Current stock has reached or fallen below configured reorder thresholds.',
      recommendation: 'Review replenishment quantities in Procurement before stock runs out.',
    });
  }

  // 4. Expense-to-sales ratio observation
  if (netSales > 0) {
    const ratio = (operatingExpenses / netSales) * 100;
    insights.push({
      id: 'ins-expense-ratio',
      type: ratio > 15 ? 'Warning' : 'Observation',
      title: 'Operating expense ratio',
      metric: `${ratio.toFixed(1)}% of Net Sales`,
      explanation: `Recorded operating expenses represent ${ratio.toFixed(1)}% of net sales for the period.`,
      recommendation:
        ratio > 15
          ? 'Review top expense categories in Accounts to identify cost-saving opportunities.'
          : 'Operating expenses remain within a controlled range relative to sales.',
    });
  }

  return insights;
}
