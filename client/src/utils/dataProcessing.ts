import type { Transaction, CashFlowSummary, WeeklyFlow, CategorySummary, CountryFlow } from '../types';

export const calculateSummary = (transactions: Transaction[]): CashFlowSummary => {
  let totalInflow = 0;
  let totalOutflow = 0;

  transactions.forEach(t => {
    if (t.Category_type === 'Inflow') {
      totalInflow += t.Amount_USD;
    } else if (t.Category_type === 'Outflow') {
      totalOutflow += t.Amount_USD;
    }
  });

  return {
    totalInflow,
    totalOutflow,
    netCashFlow: totalInflow - totalOutflow
  };
};

export const getNetCashFlowByCountry = (transactions: Transaction[]): CountryFlow[] => {
  const countryMap = new Map<string, number>();

  transactions.forEach(t => {
      const current = countryMap.get(t.Country_code) || 0;
      if (t.Category_type === 'Inflow') {
          countryMap.set(t.Country_code, current + t.Amount_USD);
      } else {
          countryMap.set(t.Country_code, current - t.Amount_USD);
      }
  });

  return Array.from(countryMap.entries()).map(([country, netCashFlow]) => ({
      country,
      netCashFlow
  })).sort((a, b) => b.netCashFlow - a.netCashFlow);
};

export const getCategorySummary = (transactions: Transaction[], type: 'Inflow' | 'Outflow'): CategorySummary[] => {
  const catMap = new Map<string, number>();

  transactions
    .filter(t => t.Category_type === type)
    .forEach(t => {
      const current = catMap.get(t.Category_name) || 0;
      catMap.set(t.Category_name, current + t.Amount_USD);
    });

  return Array.from(catMap.entries()).map(([name, value]) => ({
    name,
    value,
    type
  })).sort((a, b) => b.value - a.value);
};

export const getWeeklyFlow = (transactions: Transaction[], gap: 'week' | 'month' = 'week'): WeeklyFlow[] => {
    // Helper to get week/month key
    const getKey = (dateStr: string) => {
        const date = new Date(dateStr);
        if (isNaN(date.getTime())) return 'Invalid Date';
        
        if (gap === 'month') {
            return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        }
        
        // For weeks, we can use ISO week or just start of week
        // Simplified: Start of the week (Sunday)
        const d = new Date(date);
        const day = d.getDay();
        const diff = d.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is sunday
        const monday = new Date(d.setDate(diff));
        return monday.toISOString().split('T')[0];
    };

    const flowMap = new Map<string, { inflow: number, outflow: number }>();

    transactions.forEach(t => {
        const key = getKey(t.Posting_date);
        if (key === 'Invalid Date') return;

        if (!flowMap.has(key)) {
            flowMap.set(key, { inflow: 0, outflow: 0 });
        }
        const current = flowMap.get(key)!;
        
        if (t.Category_type === 'Inflow') {
            current.inflow += t.Amount_USD;
        } else {
            current.outflow += t.Amount_USD;
        }
    });

    return Array.from(flowMap.entries()).map(([week, data]) => ({
        week,
        inflow: data.inflow,
        outflow: data.outflow,
        net: data.inflow - data.outflow
    })).sort((a, b) => a.week.localeCompare(b.week));
};
