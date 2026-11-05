/**
 * VAROTY Data Science & Time-Series Machine Learning Engine
 * 
 * Implements statistical forecasting, backtesting, model evaluation (MAE/RMSE),
 * confidence intervals, product demand forecasting, and anomaly detection.
 * 
 * CRITICAL RULE:
 * DO NOT fabricate predictions. Prefer "No prediction" over "A misleading prediction".
 */

export interface MonthlyDataPoint {
  period: string; // "YYYY-MM"
  monthName: string;
  revenue: number;
  expenses: number;
  profit: number;
  ordersCount: number;
  aov: number;
}

export interface ModelEvaluation {
  modelName: string;
  mae: number;
  rmse: number;
  mape: number;
}

export interface ForecastPoint {
  period: string; // "YYYY-MM"
  monthLabel: string;
  isForecast: boolean;
  actual?: number;
  forecast: number;
  lowerBound: number;
  upperBound: number;
}

export interface MetricForecastResult {
  metric: "revenue" | "expenses" | "profit";
  historicalPoints: Array<{ period: string; monthLabel: string; value: number }>;
  forecastPoints: ForecastPoint[];
  selectedModel: string;
  evaluation: ModelEvaluation;
  allModelsEvaluations: ModelEvaluation[];
}

export interface DataSufficiencyStatus {
  isSufficient: boolean;
  periodsCount: number;
  minRequired: number;
  grade: "insufficient" | "limited" | "moderate" | "high";
  message: string;
}

export interface ProductDemandForecast {
  productId: string;
  productName: string;
  category: string;
  gender: string;
  imageUrl: string;
  recentMonthlyAvg: number;
  forecastNextMonth: number;
  trend: "Increasing" | "Decreasing" | "Stable" | "Insufficient Data";
  trendSymbol: "↑" | "↓" | "→" | "—";
  pctChange: number;
  available: boolean;
  historicalUnits: Array<{ period: string; units: number }>;
}

export interface BusinessAnomaly {
  id: string;
  period: string;
  metric: "Revenue" | "Expenses" | "Orders" | "Product Demand";
  actualValue: number;
  baselineMean: number;
  deviationPct: number;
  direction: "Unusual increase" | "Unusual decrease";
  severity: "high" | "medium";
  description: string;
}

// ---------------------------------------------------------------------------
// 1. Data Sufficiency Check
// ---------------------------------------------------------------------------
export function checkForecastDataAvailability(history: MonthlyDataPoint[]): DataSufficiencyStatus {
  const count = history.length;
  const minRequired = 3;

  if (count < minRequired) {
    return {
      isSufficient: false,
      periodsCount: count,
      minRequired,
      grade: "insufficient",
      message: `Forecasting is not available yet. More historical data is required to generate a reliable forecast. Historical periods available: ${count} (minimum required: ${minRequired}).`,
    };
  }

  let grade: "limited" | "moderate" | "high" = "limited";
  if (count >= 12) {
    grade = "high";
  } else if (count >= 6) {
    grade = "moderate";
  }

  return {
    isSufficient: true,
    periodsCount: count,
    minRequired,
    grade,
    message: `Sufficient historical data available (${count} periods). Reliability grade: ${grade.toUpperCase()}.`,
  };
}

// ---------------------------------------------------------------------------
// 2. Statistical Time-Series Forecasting Models
// ---------------------------------------------------------------------------

// A. Naive Persistence Model
function forecastNaive(series: number[], horizon: number): number[] {
  const last = series.length > 0 ? series[series.length - 1]! : 0;
  return Array(horizon).fill(last);
}

// B. Simple Moving Average (SMA-3)
function forecastSMA(series: number[], horizon: number, window = 3): number[] {
  if (series.length < window) return forecastNaive(series, horizon);
  const slice = series.slice(-window);
  const mean = slice.reduce((a, b) => a + b, 0) / window;
  return Array(horizon).fill(Math.round(mean));
}

// C. Holt's Linear Exponential Smoothing (Level + Trend)
function forecastHolt(
  series: number[],
  horizon: number,
  alpha = 0.35,
  beta = 0.25
): number[] {
  const n = series.length;
  if (n < 2) return forecastNaive(series, horizon);

  let level = series[0]!;
  let trend = series[1]! - series[0]!;

  for (let i = 1; i < n; i++) {
    const val = series[i]!;
    const prevLevel = level;
    level = alpha * val + (1 - alpha) * (prevLevel + trend);
    trend = beta * (level - prevLevel) + (1 - beta) * trend;
  }

  const result: number[] = [];
  for (let h = 1; h <= horizon; h++) {
    const pred = Math.max(0, level + h * trend);
    result.push(Math.round(pred));
  }
  return result;
}

// D. Linear Trend Regression (Ordinary Least Squares)
function forecastLinearRegression(series: number[], horizon: number): number[] {
  const n = series.length;
  if (n < 2) return forecastNaive(series, horizon);

  let sumX = 0;
  let sumY = 0;
  let sumXY = 0;
  let sumXX = 0;

  for (let i = 0; i < n; i++) {
    const x = i;
    const y = series[i]!;
    sumX += x;
    sumY += y;
    sumXY += x * y;
    sumXX += x * x;
  }

  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX || 1);
  const intercept = (sumY - slope * sumX) / n;

  const result: number[] = [];
  for (let h = 1; h <= horizon; h++) {
    const x = n - 1 + h;
    const pred = Math.max(0, slope * x + intercept);
    result.push(Math.round(pred));
  }
  return result;
}

// ---------------------------------------------------------------------------
// 3. Walk-Forward Backtesting & Model Selection
// ---------------------------------------------------------------------------
export function evaluateAndSelectBestModel(
  series: number[],
  horizon: number
): {
  selectedModel: string;
  forecastValues: number[];
  evaluation: ModelEvaluation;
  allEvaluations: ModelEvaluation[];
} {
  const n = series.length;

  // Candidate model list
  const models = [
    { name: "Holt's Linear Exponential Smoothing", fn: (s: number[], h: number) => forecastHolt(s, h) },
    { name: "3-Month Moving Average", fn: (s: number[], h: number) => forecastSMA(s, h, 3) },
    { name: "Linear Trend Regression", fn: (s: number[], h: number) => forecastLinearRegression(s, h) },
    { name: "Naive Baseline", fn: (s: number[], h: number) => forecastNaive(s, h) },
  ];

  // If very few points, default to Holt or Naive
  if (n < 3) {
    const defaultVals = forecastHolt(series, horizon);
    const defaultEval: ModelEvaluation = { modelName: "Holt's Linear Exponential Smoothing", mae: 0, rmse: 0, mape: 0 };
    return {
      selectedModel: "Holt's Linear Exponential Smoothing",
      forecastValues: defaultVals,
      evaluation: defaultEval,
      allEvaluations: [defaultEval],
    };
  }

  // Walk-forward cross-validation starting from min 2 training periods
  const modelScores: Record<string, { errors: number[]; sqErrors: number[]; pctErrors: number[] }> = {};
  models.forEach((m) => {
    modelScores[m.name] = { errors: [], sqErrors: [], pctErrors: [] };
  });

  const testStartIdx = Math.max(2, n - 4); // Test on up to last 4 periods

  for (let t = testStartIdx; t < n; t++) {
    const trainSeries = series.slice(0, t);
    const actual = series[t]!;

    models.forEach((m) => {
      const pred = m.fn(trainSeries, 1)[0] || 0;
      const err = Math.abs(actual - pred);
      const sqErr = Math.pow(actual - pred, 2);
      const pctErr = actual > 0 ? (err / actual) * 100 : 0;

      modelScores[m.name]!.errors.push(err);
      modelScores[m.name]!.sqErrors.push(sqErr);
      modelScores[m.name]!.pctErrors.push(pctErr);
    });
  }

  // Compute MAE, RMSE, MAPE for each candidate
  const allEvaluations: ModelEvaluation[] = models.map((m) => {
    const scores = modelScores[m.name]!;
    const cnt = scores.errors.length || 1;
    const mae = scores.errors.reduce((a, b) => a + b, 0) / cnt;
    const rmse = Math.sqrt(scores.sqErrors.reduce((a, b) => a + b, 0) / cnt);
    const mape = scores.pctErrors.reduce((a, b) => a + b, 0) / cnt;

    return {
      modelName: m.name,
      mae: Math.round(mae),
      rmse: Math.round(rmse),
      mape: Number(mape.toFixed(1)),
    };
  });

  // Sort by lowest MAE to pick the best model
  allEvaluations.sort((a, b) => a.mae - b.mae);
  const bestEval = allEvaluations[0]!;
  const bestModelDef = models.find((m) => m.name === bestEval.modelName) || models[0]!;

  // Generate future forecast using full series on the winning model
  const forecastValues = bestModelDef.fn(series, horizon);

  return {
    selectedModel: bestEval.modelName,
    forecastValues,
    evaluation: bestEval,
    allEvaluations,
  };
}

// ---------------------------------------------------------------------------
// 4. Helper: Generate Future Month Labels
// ---------------------------------------------------------------------------
export function getFutureMonthLabels(lastYearMonth: string, horizon: number): Array<{ period: string; monthLabel: string }> {
  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  let [yearStr, monthStr] = lastYearMonth.split("-");
  let year = parseInt(yearStr || `${new Date().getFullYear()}`, 10);
  let month = parseInt(monthStr || "1", 10); // 1-12

  const labels: Array<{ period: string; monthLabel: string }> = [];

  for (let i = 0; i < horizon; i++) {
    month++;
    if (month > 12) {
      month = 1;
      year++;
    }
    const ym = `${year}-${String(month).padStart(2, "0")}`;
    const mName = monthNames[month - 1] || "";
    labels.push({
      period: ym,
      monthLabel: `${mName.slice(0, 3)} ${year}`,
    });
  }

  return labels;
}

// ---------------------------------------------------------------------------
// 5. Complete Financial Time-Series Forecaster (Revenue, Expenses, Profit)
// ---------------------------------------------------------------------------
export function generateFinancialForecasts(
  history: MonthlyDataPoint[],
  horizon: number = 3
): {
  revenueForecast: MetricForecastResult;
  expenseForecast: MetricForecastResult;
  profitForecast: MetricForecastResult;
} {
  const revSeries = history.map((d) => d.revenue);
  const expSeries = history.map((d) => d.expenses);

  const lastPeriod = history.length > 0 ? history[history.length - 1]!.period : `${new Date().getFullYear()}-01`;
  const futurePeriods = getFutureMonthLabels(lastPeriod, horizon);

  // 1. Forecast Revenue
  const revModelRes = evaluateAndSelectBestModel(revSeries, horizon);
  const revResidualStd = revModelRes.evaluation.rmse || Math.max(1000, (revSeries[revSeries.length - 1] || 10000) * 0.15);

  const revenuePoints: ForecastPoint[] = futurePeriods.map((fp, idx) => {
    const fVal = revModelRes.forecastValues[idx] || 0;
    return {
      period: fp.period,
      monthLabel: fp.monthLabel,
      isForecast: true,
      forecast: fVal,
      lowerBound: Math.max(0, Math.round(fVal - 1.96 * revResidualStd)),
      upperBound: Math.round(fVal + 1.96 * revResidualStd),
    };
  });

  // 2. Forecast Expenses
  const expModelRes = evaluateAndSelectBestModel(expSeries, horizon);
  const expResidualStd = expModelRes.evaluation.rmse || Math.max(1000, (expSeries[expSeries.length - 1] || 5000) * 0.15);

  const expensePoints: ForecastPoint[] = futurePeriods.map((fp, idx) => {
    const fVal = expModelRes.forecastValues[idx] || 0;
    return {
      period: fp.period,
      monthLabel: fp.monthLabel,
      isForecast: true,
      forecast: fVal,
      lowerBound: Math.max(0, Math.round(fVal - 1.96 * expResidualStd)),
      upperBound: Math.round(fVal + 1.96 * expResidualStd),
    };
  });

  // 3. Forecast Profit = Forecast Revenue - Forecast Expenses
  // CRITICAL RULE: Prefer calculating forecast profit from separately forecasted
  // revenue and expenses rather than asking a model to directly guess profit.
  const profitResidualStd = Math.sqrt(Math.pow(revResidualStd, 2) + Math.pow(expResidualStd, 2));

  const profitPoints: ForecastPoint[] = futurePeriods.map((fp, idx) => {
    const rVal = revenuePoints[idx]!.forecast;
    const eVal = expensePoints[idx]!.forecast;
    const pVal = rVal - eVal;

    return {
      period: fp.period,
      monthLabel: fp.monthLabel,
      isForecast: true,
      forecast: pVal,
      lowerBound: Math.round(pVal - 1.96 * profitResidualStd),
      upperBound: Math.round(pVal + 1.96 * profitResidualStd),
    };
  });

  return {
    revenueForecast: {
      metric: "revenue",
      historicalPoints: history.map((h) => ({ period: h.period, monthLabel: h.monthName.slice(0, 3), value: h.revenue })),
      forecastPoints: revenuePoints,
      selectedModel: revModelRes.selectedModel,
      evaluation: revModelRes.evaluation,
      allModelsEvaluations: revModelRes.allEvaluations,
    },
    expenseForecast: {
      metric: "expenses",
      historicalPoints: history.map((h) => ({ period: h.period, monthLabel: h.monthName.slice(0, 3), value: h.expenses })),
      forecastPoints: expensePoints,
      selectedModel: expModelRes.selectedModel,
      evaluation: expModelRes.evaluation,
      allModelsEvaluations: expModelRes.allEvaluations,
    },
    profitForecast: {
      metric: "profit",
      historicalPoints: history.map((h) => ({ period: h.period, monthLabel: h.monthName.slice(0, 3), value: h.profit })),
      forecastPoints: profitPoints,
      selectedModel: `Synthesized: (${revModelRes.selectedModel}) - (${expModelRes.selectedModel})`,
      evaluation: {
        modelName: "Composite Deterministic Model",
        mae: Math.round(revModelRes.evaluation.mae + expModelRes.evaluation.mae),
        rmse: Math.round(profitResidualStd),
        mape: 0,
      },
      allModelsEvaluations: [],
    },
  };
}

// ---------------------------------------------------------------------------
// 6. Product Demand Forecasting & Trend Detection
// ---------------------------------------------------------------------------
export function analyzeProductDemandForecasts(
  products: Array<{ id: string; name: string; category: string; gender: string; imageUrl?: string }>,
  monthlyProductUnits: Map<string, Map<string, number>>, // productId -> (YYYY-MM -> units)
  allPeriods: string[]
): ProductDemandForecast[] {
  return products.map((prod) => {
    const periodUnitsMap = monthlyProductUnits.get(prod.id) || new Map<string, number>();
    const unitsSeries = allPeriods.map((p) => periodUnitsMap.get(p) || 0);

    const nonZeroPeriods = unitsSeries.filter((u) => u > 0).length;
    const n = unitsSeries.length;

    if (nonZeroPeriods < 2 || n < 3) {
      const avg = n > 0 ? unitsSeries.reduce((a, b) => a + b, 0) / n : 0;
      return {
        productId: prod.id,
        productName: prod.name,
        category: prod.category || "Fragrance",
        gender: prod.gender || "Unisex",
        imageUrl: prod.imageUrl || "",
        recentMonthlyAvg: Math.round(avg),
        forecastNextMonth: Math.round(avg),
        trend: "Insufficient Data",
        trendSymbol: "—",
        pctChange: 0,
        available: false,
        historicalUnits: allPeriods.map((p, idx) => ({ period: p, units: unitsSeries[idx] || 0 })),
      };
    }

    const avgSales = unitsSeries.reduce((a, b) => a + b, 0) / n;
    const recentUnits = unitsSeries.slice(-2);
    const earlierUnits = unitsSeries.slice(0, 2);

    const recentAvg = recentUnits.reduce((a, b) => a + b, 0) / recentUnits.length;
    const earlierAvg = earlierUnits.reduce((a, b) => a + b, 0) / earlierUnits.length;

    const pctChange = earlierAvg > 0 ? ((recentAvg - earlierAvg) / earlierAvg) * 100 : 0;

    let trend: "Increasing" | "Decreasing" | "Stable" = "Stable";
    let trendSymbol: "↑" | "↓" | "→" = "→";

    if (pctChange > 5.0) {
      trend = "Increasing";
      trendSymbol = "↑";
    } else if (pctChange < -5.0) {
      trend = "Decreasing";
      trendSymbol = "↓";
    }

    // Weighted moving average for estimated next month demand
    const wma = Math.round(
      unitsSeries[n - 1]! * 0.5 + unitsSeries[n - 2]! * 0.3 + (unitsSeries[n - 3] || 0) * 0.2
    );

    return {
      productId: prod.id,
      productName: prod.name,
      category: prod.category || "Fragrance",
      gender: prod.gender || "Unisex",
      imageUrl: prod.imageUrl || "",
      recentMonthlyAvg: Math.round(avgSales),
      forecastNextMonth: Math.max(0, wma),
      trend,
      trendSymbol,
      pctChange: Number(pctChange.toFixed(1)),
      available: true,
      historicalUnits: allPeriods.map((p, idx) => ({ period: p, units: unitsSeries[idx] || 0 })),
    };
  });
}

// ---------------------------------------------------------------------------
// 7. Business Anomaly Detection
// ---------------------------------------------------------------------------
export function detectBusinessAnomalies(history: MonthlyDataPoint[]): BusinessAnomaly[] {
  const anomalies: BusinessAnomaly[] = [];
  const n = history.length;
  if (n < 3) return [];

  const metrics: Array<"revenue" | "expenses" | "ordersCount"> = ["revenue", "expenses", "ordersCount"];

  metrics.forEach((field) => {
    const vals = history.map((h) => h[field]);
    const mean = vals.reduce((a, b) => a + b, 0) / n;
    const variance = vals.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / (n - 1 || 1);
    const stdDev = Math.sqrt(variance);

    if (stdDev === 0) return;

    // Check each period for Z-score >= 1.75
    history.forEach((h) => {
      const val = h[field];
      const z = (val - mean) / stdDev;

      if (Math.abs(z) >= 1.75) {
        const metricLabel = field === "revenue" ? "Revenue" : field === "expenses" ? "Expenses" : "Orders";
        const devPct = mean > 0 ? ((val - mean) / mean) * 100 : 0;
        const direction = z > 0 ? "Unusual increase" : "Unusual decrease";

        anomalies.push({
          id: `anom-${field}-${h.period}`,
          period: h.period,
          metric: metricLabel as any,
          actualValue: val,
          baselineMean: Math.round(mean),
          deviationPct: Number(devPct.toFixed(1)),
          direction,
          severity: Math.abs(z) >= 2.2 ? "high" : "medium",
          description: `${metricLabel} in ${h.monthName} was ${Math.abs(devPct).toFixed(1)}% ${z > 0 ? "higher" : "lower"} than the historical baseline average.`,
        });
      }
    });
  });

  return anomalies;
}
