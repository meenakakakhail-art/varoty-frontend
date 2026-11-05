import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireAdminAuth } from "@/integrations/supabase/auth-middleware";
import { getFinancialSummary } from "./financial.functions";
import { getProductProfitabilitySummary } from "./product-profitability.functions";
import { getBusinessForecasting } from "./forecasting.functions";
import { formatPrice } from "./products";

// ---------------------------------------------------------------------------
// Schemas
// ---------------------------------------------------------------------------

export const AIInsightRequestSchema = z.object({
  dateRange: z.enum(["all", "today", "this_week", "this_month", "last_month", "this_quarter", "this_year", "last_year", "custom"]).optional().default("this_month"),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});

export const AIChatRequestSchema = z.object({
  question: z.string().min(1, "Question cannot be empty"),
  history: z.array(z.object({
    role: z.enum(["user", "assistant"]),
    content: z.string(),
  })).optional().default([]),
});

// ---------------------------------------------------------------------------
// 1. Get AI Business Insights
// ---------------------------------------------------------------------------

export const getAIBusinessInsights = createServerFn({ method: "POST" })
  .middleware([requireAdminAuth])
  .validator((data: unknown) => AIInsightRequestSchema.parse(data))
  .handler(async ({ data }) => {
    try {
      const { dateRange, startDate, endDate } = data;

      // Fetch verified financial and product profitability data concurrently
      const [finRes, prodRes] = await Promise.all([
        getFinancialSummary({ data: { dateRange, startDate, endDate } as any }),
        getProductProfitabilitySummary({ data: { dateRange, startDate, endDate } as any }),
      ]);

      const summary = finRes.summary;
      const expenseBreakdown = finRes.expenseBreakdown || [];
      const prodSummary = prodRes.summary;
      const prodHighlights = prodRes.highlights;
      const products = prodRes.products || [];

      const insights: Array<{
        id: string;
        category: "revenue" | "expense" | "profit" | "product" | "operational";
        title: string;
        text: string;
        importance: "high" | "normal";
      }> = [];

      // 1. Revenue Trajectory
      if (summary.totalIncome > 0) {
        let revText = `Total revenue generated in this period is ${formatPrice(summary.totalIncome)} across ${summary.totalOrdersCount} completed orders.`;
        if (summary.revenueChangePct != null && !isNaN(summary.revenueChangePct)) {
          const isUp = summary.revenueChangePct >= 0;
          revText += ` Revenue ${isUp ? "increased" : "decreased"} by ${Math.abs(summary.revenueChangePct).toFixed(1)}% compared with the previous equivalent period.`;
        }
        insights.push({
          id: "ins-rev",
          category: "revenue",
          title: "Revenue Trajectory",
          text: revText,
          importance: summary.revenueChangePct && summary.revenueChangePct < 0 ? "high" : "normal",
        });
      } else {
        insights.push({
          id: "ins-rev-none",
          category: "revenue",
          title: "Revenue Trajectory",
          text: "No order sales or revenue recorded for the selected period.",
          importance: "normal",
        });
      }

      // 2. Expense Concentration
      if (summary.totalExpense > 0 && expenseBreakdown.length > 0 && expenseBreakdown[0]) {
        const largestExp = expenseBreakdown[0];
        insights.push({
          id: "ins-exp",
          category: "expense",
          title: "Expense Concentration",
          text: `${largestExp.categoryName} represents the largest operational expenditure at ${formatPrice(largestExp.amount)} (${largestExp.percentage.toFixed(1)}% of total expenses).`,
          importance: largestExp.percentage > 40 ? "high" : "normal",
        });
      } else {
        insights.push({
          id: "ins-exp-none",
          category: "expense",
          title: "Expense Concentration",
          text: "No operating expenses or manufacturing costs logged for this period.",
          importance: "normal",
        });
      }

      // 3. Profitability Margin
      if (summary.totalIncome > 0 || summary.totalExpense > 0) {
        const isLoss = summary.netProfit < 0;
        const profitText = isLoss
          ? `Operating at a net loss of ${formatPrice(Math.abs(summary.netProfit))} for this period, as operational costs exceeded total revenue.`
          : `Net profit achieved is ${formatPrice(summary.netProfit)} with a realized profit margin of ${summary.profitMargin.toFixed(1)}%.`;

        insights.push({
          id: "ins-prof",
          category: "profit",
          title: isLoss ? "Net Loss Alert" : "Profitability Margin",
          text: profitText,
          importance: isLoss ? "high" : "normal",
        });
      } else {
        insights.push({
          id: "ins-prof-none",
          category: "profit",
          title: "Profitability Margin",
          text: "No profit or margin data available for the selected period.",
          importance: "normal",
        });
      }

      // 4. Cost Data Incomplete
      if (prodSummary.missingCostCount > 0) {
        insights.push({
          id: "ins-prod-missing-cost",
          category: "operational",
          title: "Cost Data Incomplete",
          text: `${prodSummary.missingCostCount} product(s) do not have a defined unit cost price. Add cost prices in Product Management to calculate true COGS and gross margins.`,
          importance: "high",
        });
      } else {
        insights.push({
          id: "ins-prod-missing-cost-none",
          category: "operational",
          title: "Cost Data Incomplete",
          text: "All catalog fragrances have verified unit cost records configured for margin auditing.",
          importance: "normal",
        });
      }

      return {
        insights,
        periodLabel: dateRange.replace("_", " ").toUpperCase(),
        generatedAt: new Date().toISOString(),
      };
    } catch (err: any) {
      console.error("[getAIBusinessInsights Error]:", err);
      throw new Error(err.message || "Failed to generate AI business insights");
    }
  });

// ---------------------------------------------------------------------------
// 2. Query AI Financial Assistant (Natural Language Query Engine)
// ---------------------------------------------------------------------------

export const queryAIFinancialAssistant = createServerFn({ method: "POST" })
  .middleware([requireAdminAuth])
  .validator((data: unknown) => AIChatRequestSchema.parse(data))
  .handler(async ({ data }) => {
    try {
      const { question, history } = data;
      const qLower = question.toLowerCase().trim();

      // Check for Anomaly Detection queries
      if (qLower.includes("anomaly") || qLower.includes("anomalies") || qLower.includes("unusual")) {
        const fcRes = await getBusinessForecasting({ data: { horizon: 1 } });
        const anomList = fcRes.anomalies || [];
        if (anomList.length === 0) {
          return {
            answer: "No unusual statistical financial anomalies were detected across the analyzed historical periods. Revenue, expenses, and order trends remain within normal deviation boundaries.",
            period: "All Historical Periods",
            metrics: [{ label: "Detected Anomalies", value: "0" }],
            source: "Varoty Anomaly Detection Engine (Z-Score & IQR)",
          };
        }

        const formatted = anomList.map((a: any) => `- **${a.metric} (${a.period})**: ${a.description}`).join("\n");
        return {
          answer: `The Data Science engine detected **${anomList.length}** statistical anomalies:\n\n${formatted}\n\n*Identified using Z-score (>= 1.75) and IQR deviation against historical baseline averages.*`,
          period: "All Historical Periods",
          metrics: [{ label: "Anomalies Count", value: String(anomList.length) }],
          source: "Varoty Anomaly Detection Engine",
        };
      }

      // Check for Future / Forecasting questions (Rule: NEVER invent forecasts)
      if (
        qLower.includes("forecast") ||
        qLower.includes("predict") ||
        qLower.includes("next month") ||
        qLower.includes("next year") ||
        qLower.includes("future") ||
        qLower.includes("will we make") ||
        qLower.includes("will revenue")
      ) {
        const fcRes = await getBusinessForecasting({ data: { horizon: 1 } });
        if (!fcRes.forecastAvailable) {
          return {
            answer: `Forecasting is not available yet. More historical data is required to generate a reliable forecast. Historical periods available: ${fcRes.sufficiency.periodsCount} (minimum required: ${fcRes.sufficiency.minRequired}).`,
            period: "Forward Looking",
            metrics: [{ label: "Historical Observations", value: String(fcRes.sufficiency.periodsCount) }],
            source: "VAROTY Data Sufficiency Engine",
          };
        }

        const nextRev = fcRes.revenueForecast?.forecastPoints?.[0];
        const nextExp = fcRes.expenseForecast?.forecastPoints?.[0];
        const nextProf = fcRes.profitForecast?.forecastPoints?.[0];

        const answer = `### Executive Financial Forecast (Next Month: ${nextRev?.monthLabel || "Upcoming"})

- **Estimated Revenue**: ${formatPrice(nextRev?.forecast || 0)} *(Estimated Range: ${formatPrice(nextRev?.lowerBound || 0)} – ${formatPrice(nextRev?.upperBound || 0)})*
- **Estimated Expenses**: ${formatPrice(nextExp?.forecast || 0)} *(Estimated Range: ${formatPrice(nextExp?.lowerBound || 0)} – ${formatPrice(nextExp?.upperBound || 0)})*
- **Estimated Net Profit**: ${formatPrice(nextProf?.forecast || 0)} *(Derived from Forecast Revenue - Forecast Expenses)*

*Model: ${fcRes.revenueForecast?.selectedModel} · Backtesting MAE: ${formatPrice(fcRes.revenueForecast?.evaluation?.mae || 0)} · Forecasts are model estimates and not guaranteed business outcomes.*`;

        return {
          answer,
          period: `Next Month (${nextRev?.monthLabel})`,
          metrics: [
            { label: "Est. Revenue", value: formatPrice(nextRev?.forecast || 0) },
            { label: "Est. Expenses", value: formatPrice(nextExp?.forecast || 0) },
            { label: "Est. Profit", value: formatPrice(nextProf?.forecast || 0) },
          ],
          source: "Varoty Data Science & Time-Series Engine",
        };
      }

      // Check for Customer LTV questions (Rule: NEVER invent fake customer LTV)
      if (
        qLower.includes("valuable customer") ||
        qLower.includes("customer ltv") ||
        qLower.includes("lifetime value") ||
        qLower.includes("best customer") ||
        qLower.includes("top customer")
      ) {
        return {
          answer: "Customer lifetime-value analytics are not currently available. Dedicated cohort metrics will be supported in a future customer analytics phase.",
          period: "All Time",
          metrics: [],
          source: "VAROTY Financial System Notice",
        };
      }

      // Check for Non-Financial / Unrelated questions
      if (
        qLower.includes("weather") ||
        qLower.includes("joke") ||
        qLower.includes("movie") ||
        qLower.includes("who are you") && !qLower.includes("varoty")
      ) {
        return {
          answer: "I am Varoty's AI Financial Assistant, focused on internal business, sales, expenses, and product profitability analytics. Ask me about revenue, expenses, net profit, margins, or perfume sales.",
          period: "System",
          metrics: [],
          source: "VAROTY Assistant Role",
        };
      }

      // Determine Date Range from Natural Language
      let targetRange: "all" | "today" | "this_week" | "this_month" | "last_month" | "this_quarter" | "this_year" | "last_year" = "this_month";
      let periodLabel = "Current Month";

      if (qLower.includes("last month") || qLower.includes("previous month")) {
        targetRange = "last_month";
        periodLabel = "Last Month";
      } else if (qLower.includes("this year") || qLower.includes("yearly") || qLower.includes("annual")) {
        targetRange = "this_year";
        periodLabel = "This Year";
      } else if (qLower.includes("last year") || qLower.includes("previous year")) {
        targetRange = "last_year";
        periodLabel = "Last Year";
      } else if (qLower.includes("today")) {
        targetRange = "today";
        periodLabel = "Today";
      } else if (qLower.includes("this week")) {
        targetRange = "this_week";
        periodLabel = "This Week";
      } else if (qLower.includes("all time") || qLower.includes("overall") || qLower.includes("lifetime")) {
        targetRange = "all";
        periodLabel = "All Time";
      } else if (qLower.includes("quarter") || qLower.includes("q1") || qLower.includes("q2") || qLower.includes("q3") || qLower.includes("q4")) {
        targetRange = "this_quarter";
        periodLabel = "This Quarter";
      }

      // Contextual Follow-up Detection (from conversation history)
      // e.g. Admin previously asked "How much did we earn in September?", then asks "What about last month?"
      if ((qLower.startsWith("what about") || qLower.startsWith("how about")) && history.length > 0) {
        const lastUserQ = history.filter((h) => h.role === "user").pop()?.content.toLowerCase() || "";
        if (lastUserQ.includes("earn") || lastUserQ.includes("revenue") || lastUserQ.includes("sales")) {
          // Inherit revenue question intent
        }
      }

      // Fetch Real Verified Financial and Product Data
      const [finData, prodData] = await Promise.all([
        getFinancialSummary({ data: { dateRange: targetRange } as any }),
        getProductProfitabilitySummary({ data: { dateRange: targetRange } as any }),
      ]);

      const summary = finData.summary;
      const expenseBreakdown = finData.expenseBreakdown || [];
      const prodHighlights = prodData.highlights;
      const products = prodData.products || [];
      const monthlyBreakdown = finData.monthlyBreakdown || [];

      // ---------------------------------------------------------------------
      // 1. COMPARISON QUESTIONS
      // ---------------------------------------------------------------------
      if (qLower.includes("compare") || (qLower.includes("vs") && (qLower.includes("month") || qLower.includes("year")))) {
        const revDiff = summary.revenueChangePct != null ? `${summary.revenueChangePct >= 0 ? "+" : ""}${summary.revenueChangePct.toFixed(1)}%` : "N/A";
        const expDiff = summary.expenseChangePct != null ? `${summary.expenseChangePct >= 0 ? "+" : ""}${summary.expenseChangePct.toFixed(1)}%` : "N/A";
        const profDiff = summary.profitChangePct != null ? `${summary.profitChangePct >= 0 ? "+" : ""}${summary.profitChangePct.toFixed(1)}%` : "N/A";

        const answer = `### Performance Comparison (${periodLabel} vs Previous Period)

- **Revenue**: ${formatPrice(summary.totalIncome)} (${revDiff})
- **Expenses**: ${formatPrice(summary.totalExpense)} (${expDiff})
- **Net Profit**: ${formatPrice(summary.netProfit)} (${profDiff})
- **Completed Orders**: ${summary.totalOrdersCount} (${summary.ordersChangePct != null ? `${summary.ordersChangePct >= 0 ? "+" : ""}${summary.ordersChangePct.toFixed(1)}%` : "N/A"})
- **Average Order Value**: ${formatPrice(summary.aov)}

*Based on Varoty financial and order data.*`;

        return {
          answer,
          period: periodLabel,
          metrics: [
            { label: "Revenue", value: formatPrice(summary.totalIncome) },
            { label: "Net Profit", value: formatPrice(summary.netProfit) },
            { label: "Orders", value: String(summary.totalOrdersCount) },
          ],
          source: "Varoty internal financial data",
        };
      }

      // ---------------------------------------------------------------------
      // 2. PRODUCT QUESTIONS
      // ---------------------------------------------------------------------
      if (
        qLower.includes("product") ||
        qLower.includes("perfume") ||
        qLower.includes("fragrance") ||
        qLower.includes("cogs") ||
        qLower.includes("most sold") ||
        qLower.includes("sold the most") ||
        qLower.includes("cost data")
      ) {
        // Missing cost data question
        if (qLower.includes("missing cost") || qLower.includes("no cost")) {
          const missing = products.filter((p) => !p.hasCostData);
          if (missing.length === 0) {
            return {
              answer: "All products in your catalog currently have a recorded unit cost price. Full COGS and gross margins can be computed accurately.",
              period: periodLabel,
              metrics: [{ label: "Missing Cost Count", value: "0" }],
              source: "Varoty product catalog",
            };
          }
          const listStr = missing.slice(0, 5).map((p) => `- **${p.productName}** (${p.gender} · ${p.category})`).join("\n");
          return {
            answer: `There are **${missing.length}** products with missing unit cost prices:\n\n${listStr}\n\n*Add cost prices in Product Management to calculate true gross margins.*`,
            period: periodLabel,
            metrics: [{ label: "Products Missing Cost", value: String(missing.length) }],
            source: "Varoty product catalog",
          };
        }

        // Most Sold / Volume question
        if (qLower.includes("sold the most") || qLower.includes("most sold") || qLower.includes("units")) {
          const topUnits = prodHighlights.mostSoldProduct;
          if (!topUnits || topUnits.unitsSold === 0) {
            return {
              answer: "There are no product sales recorded for this period.",
              period: periodLabel,
              metrics: [],
              source: "Varoty order data",
            };
          }
          return {
            answer: `**${topUnits.productName}** sold the most units during this period, with **${topUnits.unitsSold} units** sold, generating **${formatPrice(topUnits.revenue)}** in revenue.`,
            period: periodLabel,
            metrics: [
              { label: "Top Product", value: topUnits.productName },
              { label: "Units Sold", value: `${topUnits.unitsSold} units` },
              { label: "Revenue", value: formatPrice(topUnits.revenue) },
            ],
            source: "Varoty order data",
          };
        }

        // Highest Profit / Margin question
        if (qLower.includes("profit") || qLower.includes("margin")) {
          const topProfit = prodHighlights.highestGrossProfitProduct;
          if (!topProfit || !topProfit.hasCostData || topProfit.grossProfit == null) {
            return {
              answer: "There is not enough cost data available to determine product gross profit rankings for this period.",
              period: periodLabel,
              metrics: [],
              source: "Varoty product cost data",
            };
          }
          return {
            answer: `**${topProfit.productName}** generated the highest gross profit during ${periodLabel} with **${formatPrice(topProfit.grossProfit)}** in profit (${topProfit.grossMargin?.toFixed(1)}% gross margin) on **${topProfit.unitsSold} units sold**.`,
            period: periodLabel,
            metrics: [
              { label: "Top Profit Product", value: topProfit.productName },
              { label: "Gross Profit", value: formatPrice(topProfit.grossProfit) },
              { label: "Gross Margin", value: `${topProfit.grossMargin?.toFixed(1)}%` },
            ],
            source: "Varoty product & order data",
          };
        }

        // Highest Revenue Product question
        const topRev = prodHighlights.highestRevenueProduct;
        if (!topRev || topRev.revenue === 0) {
          return {
            answer: "There is not enough sales data available for this period to identify a top-performing product.",
            period: periodLabel,
            metrics: [],
            source: "Varoty order data",
          };
        }
        return {
          answer: `**${topRev.productName}** generated the highest revenue during ${periodLabel} with **${formatPrice(topRev.revenue)}** across **${topRev.unitsSold} units sold**.`,
          period: periodLabel,
          metrics: [
            { label: "Top Revenue Product", value: topRev.productName },
            { label: "Revenue", value: formatPrice(topRev.revenue) },
            { label: "Units Sold", value: `${topRev.unitsSold} units` },
          ],
          source: "Varoty order data",
        };
      }

      // ---------------------------------------------------------------------
      // 3. EXPENSE QUESTIONS
      // ---------------------------------------------------------------------
      if (
        qLower.includes("expense") ||
        qLower.includes("spend") ||
        qLower.includes("cost") ||
        qLower.includes("marketing") ||
        qLower.includes("shipping") ||
        qLower.includes("ads")
      ) {
        // Specific category query (e.g. "how much did we spend on marketing")
        if (qLower.includes("marketing") || qLower.includes("ads") || qLower.includes("advertising")) {
          const mkt = expenseBreakdown.find((c: any) => c.categoryName.toLowerCase().includes("marketing") || c.categoryName.toLowerCase().includes("ads"));
          if (mkt) {
            return {
              answer: `During ${periodLabel}, Marketing expenses totaled **${formatPrice(mkt.amount)}**, which accounted for **${mkt.percentage.toFixed(1)}%** of all business expenses.`,
              period: periodLabel,
              metrics: [
                { label: "Marketing Expense", value: formatPrice(mkt.amount) },
                { label: "Share of Expenses", value: `${mkt.percentage.toFixed(1)}%` },
              ],
              source: "Varoty financial transactions",
            };
          }
          return {
            answer: `No marketing expenses were recorded for ${periodLabel}.`,
            period: periodLabel,
            metrics: [{ label: "Marketing Expense", value: "Rs. 0" }],
            source: "Varoty financial transactions",
          };
        }

        if (expenseBreakdown.length === 0) {
          return {
            answer: `Total expenses recorded for ${periodLabel} are **${formatPrice(summary.totalExpense)}**. No specific expense breakdown entries are logged for this period.`,
            period: periodLabel,
            metrics: [{ label: "Total Expenses", value: formatPrice(summary.totalExpense) }],
            source: "Varoty financial transactions",
          };
        }

        const topExp = expenseBreakdown[0];
        if (!topExp) {
          return {
            answer: `Total expenses recorded for ${periodLabel} were **${formatPrice(summary.totalExpense)}**.`,
            period: periodLabel,
            metrics: [{ label: "Total Expenses", value: formatPrice(summary.totalExpense) }],
            source: "Varoty financial transactions",
          };
        }

        const breakdownList = expenseBreakdown.slice(0, 4).map((e: any) => `- **${e.categoryName}**: ${formatPrice(e.amount)} (${e.percentage.toFixed(1)}%)`).join("\n");

        return {
          answer: `Total expenses for ${periodLabel} were **${formatPrice(summary.totalExpense)}**.\n\nThe largest expenditure category was **${topExp.categoryName}** at **${formatPrice(topExp.amount)}** (${topExp.percentage.toFixed(1)}% of total).\n\n### Top Expenses:\n${breakdownList}`,
          period: periodLabel,
          metrics: [
            { label: "Total Expenses", value: formatPrice(summary.totalExpense) },
            { label: "Largest Category", value: topExp.categoryName },
          ],
          source: "Varoty financial transactions",
        };
      }

      // ---------------------------------------------------------------------
      // 4. PROFIT & MARGIN QUESTIONS
      // ---------------------------------------------------------------------
      if (
        qLower.includes("profit") ||
        qLower.includes("margin") ||
        qLower.includes("loss") ||
        qLower.includes("highest profit month")
      ) {
        if (qLower.includes("highest profit month") || qLower.includes("best month")) {
          const sorted = [...monthlyBreakdown].sort((a: any, b: any) => b.profit - a.profit);
          const topMonth = sorted[0];
          if (!topMonth || topMonth.profit <= 0) {
            return {
              answer: "There is not enough historical profit data to determine the highest profit month.",
              period: "This Year",
              metrics: [],
              source: "Varoty monthly reports",
            };
          }
          return {
            answer: `The highest profit month was **${topMonth.monthName}** with a net profit of **${formatPrice(topMonth.profit)}** on revenue of **${formatPrice(topMonth.revenue)}** (${topMonth.margin}% margin).`,
            period: "This Year",
            metrics: [
              { label: "Highest Profit Month", value: topMonth.monthName },
              { label: "Net Profit", value: formatPrice(topMonth.profit) },
              { label: "Margin", value: `${topMonth.margin}%` },
            ],
            source: "Varoty monthly reports",
          };
        }

        const isLoss = summary.netProfit < 0;
        return {
          answer: `For ${periodLabel}, **Net ${isLoss ? "Loss" : "Profit"}** was **${formatPrice(Math.abs(summary.netProfit))}**, resulting in a realized profit margin of **${summary.profitMargin.toFixed(1)}%**.\n\n- **Total Revenue**: ${formatPrice(summary.totalIncome)}\n- **Total Expenses**: ${formatPrice(summary.totalExpense)}`,
          period: periodLabel,
          metrics: [
            { label: isLoss ? "Net Loss" : "Net Profit", value: formatPrice(summary.netProfit) },
            { label: "Profit Margin", value: `${summary.profitMargin.toFixed(1)}%` },
          ],
          source: "Varoty financial calculations",
        };
      }

      // ---------------------------------------------------------------------
      // 5. REVENUE / SALES DEFAULT QUESTIONS
      // ---------------------------------------------------------------------
      return {
        answer: `For ${periodLabel}, total revenue was **${formatPrice(summary.totalIncome)}** across **${summary.totalOrdersCount} orders**, with an Average Order Value of **${formatPrice(summary.aov)}**.`,
        period: periodLabel,
        metrics: [
          { label: "Revenue", value: formatPrice(summary.totalIncome) },
          { label: "Orders", value: String(summary.totalOrdersCount) },
          { label: "AOV", value: formatPrice(summary.aov) },
        ],
        source: "Varoty financial and order data",
      };
    } catch (err: any) {
      console.error("[queryAIFinancialAssistant Error]:", err);
      return {
        answer: "I couldn't retrieve the latest financial data. Please try again in a moment.",
        period: "Error",
        metrics: [],
        source: "System Error Handler",
      };
    }
  });
