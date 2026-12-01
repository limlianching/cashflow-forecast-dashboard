export type CategoryType = 'Inflow' | 'Outflow';

export interface Transaction {
  File_month: string;
  Posting_date: string;
  Amount_USD: number;
  Offset_account_name: string;
  Category_name: string;
  Category_type: CategoryType;
  Country_code: string;
}

export interface CashFlowSummary {
  totalInflow: number;
  totalOutflow: number;
  netCashFlow: number;
}

export interface WeeklyFlow {
  week: string; // e.g., "2025-W01" or start date
  inflow: number;
  outflow: number;
  net: number;
}

export interface CategorySummary {
  name: string;
  value: number;
  type: CategoryType;
}

export interface CountryFlow {
  country: string;
  netCashFlow: number;
}
