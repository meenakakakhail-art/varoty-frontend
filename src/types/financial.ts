/**
 * VAROTY — Financial Types
 * Centralized financial type definitions used across Phases 1–5.
 * These mirror the Supabase financial_transactions and financial_categories tables.
 */

export type TransactionType = "income" | "expense";

export type FinancialCategory = {
  id: string;
  name: string;
  type: TransactionType;
  description?: string | null;
  created_at: string;
};

export type FinancialTransaction = {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: TransactionType;
  category_id: string | null;
  category?: FinancialCategory | null;
  reference?: string | null;
  notes?: string | null;
  created_at: string;
};

/** Aggregated financial metrics for a time period */
export type FinancialSummary = {
  revenue: number;
  expenses: number;
  profit: number;
  profitMarginPct: number;
  periodLabel: string;
  startDate: string;
  endDate: string;
};

/** Monthly data point for charts */
export type MonthlyDataPoint = {
  month: string;       // "2026-09"
  label: string;       // "Sep 2026"
  revenue: number;
  expenses: number;
  profit: number;
  orderCount: number;
};

/** Expense breakdown by category */
export type ExpenseByCategory = {
  category: string;
  amount: number;
  pct: number;
};

/** Period selector values used across financial dashboards */
export type FinancialPeriod =
  | "7d"
  | "30d"
  | "90d"
  | "this_month"
  | "last_month"
  | "this_year"
  | "last_year"
  | "all";

/** Forecast data point from Phase 5 ML engine */
export type ForecastPoint = {
  period: string;
  value: number;
  lower?: number;
  upper?: number;
  model: string;
  confidence?: number;
};

/** Full forecast response */
export type ForecastResult = {
  metric: "revenue" | "expenses" | "profit" | "product_demand";
  points: ForecastPoint[];
  hasSufficientData: boolean;
  insufficiencyReason?: string;
  generatedAt: string;
};
