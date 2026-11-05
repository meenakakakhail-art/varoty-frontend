import { formatPrice } from "./products";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

// ── CSV ──────────────────────────────────────────────────────────────────────

export function exportFinancialReportCSV(data: {
  dateRange: string;
  summary: any;
  monthlyBreakdown: any[];
  expenseBreakdown: any[];
}) {
  const { dateRange, summary, monthlyBreakdown, expenseBreakdown } = data;
  const nowStr = new Date().toLocaleString();

  const lines: string[] = [];

  // Title & Metadata
  lines.push(`VAROTY FINANCIAL & BUSINESS ANALYTICS REPORT`);
  lines.push(`Generated At,${nowStr}`);
  lines.push(`Report Period,${dateRange.toUpperCase().replace("_", " ")}`);
  lines.push(``);

  // Summary KPIs
  lines.push(`EXECUTIVE SUMMARY`);
  lines.push(`Metric,Value`);
  lines.push(`Total Revenue,${summary.totalIncome}`);
  lines.push(`Total Expenses,${summary.totalExpense}`);
  lines.push(`Net Profit / Loss,${summary.netProfit}`);
  lines.push(`Profit Margin %,${summary.profitMargin.toFixed(2)}%`);
  lines.push(`Total Orders,${summary.totalOrdersCount}`);
  lines.push(`Average Order Value (AOV),${Math.round(summary.aov)}`);
  lines.push(``);

  // Monthly Performance Breakdown
  lines.push(`MONTHLY PERFORMANCE BREAKDOWN`);
  lines.push(`Month,Revenue (PKR),Expenses (PKR),Net Profit/Loss (PKR),Profit Margin %,Orders,AOV (PKR)`);

  monthlyBreakdown.forEach((m) => {
    lines.push(
      `"${m.monthName}",${m.revenue},${m.expenses},${m.profit},${m.margin}%,${m.orders},${m.aov}`
    );
  });
  lines.push(``);

  // Expense Categories Distribution
  lines.push(`EXPENSE CATEGORY DISTRIBUTION`);
  lines.push(`Category Name,Amount (PKR),Percentage (%)`);

  expenseBreakdown.forEach((cat) => {
    lines.push(
      `"${cat.categoryName}",${cat.amount},${cat.percentage.toFixed(2)}%`
    );
  });

  const csvContent = lines.join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute(
    "download",
    `VAROTY_Financial_Report_${dateRange}_${new Date().toISOString().split("T")[0]}.csv`
  );
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// ── PDF ──────────────────────────────────────────────────────────────────────

const GOLD = [212, 175, 55] as [number, number, number];
const DARK = [19, 19, 22] as [number, number, number];
const DARKER = [7, 7, 9] as [number, number, number];
const WHITE = [255, 255, 255] as [number, number, number];
const DIM = [120, 120, 130] as [number, number, number];
const EMERALD = [16, 185, 129] as [number, number, number];
const ROSE = [244, 63, 94] as [number, number, number];

function addPdfHeader(doc: jsPDF, title: string, period: string) {
  const pageW = doc.internal.pageSize.getWidth();

  // Dark background header band
  doc.setFillColor(...DARKER);
  doc.rect(0, 0, pageW, 42, "F");

  // Gold accent bar on left
  doc.setFillColor(...GOLD);
  doc.rect(0, 0, 4, 42, "F");

  // Brand name
  doc.setTextColor(...GOLD);
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text("VAROTY", 14, 16);

  // Report title
  doc.setTextColor(...WHITE);
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(title, 14, 26);

  // Period + generated date (right-aligned)
  const generated = `Period: ${period.toUpperCase().replace("_", " ")}   |   Generated: ${new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`;
  doc.setFontSize(8);
  doc.setTextColor(...DIM);
  doc.text(generated, pageW - 14, 26, { align: "right" });
}

function addSectionTitle(doc: jsPDF, text: string, y: number) {
  doc.setFillColor(...DARK);
  doc.roundedRect(14, y - 5, doc.internal.pageSize.getWidth() - 28, 10, 2, 2, "F");
  doc.setTextColor(...GOLD);
  doc.setFontSize(8);
  doc.setFont("helvetica", "bold");
  doc.text(text.toUpperCase(), 18, y + 1.5);
  return y + 12;
}

export function exportFinancialReportPDF(data: {
  dateRange: string;
  summary: any;
  monthlyBreakdown: any[];
  expenseBreakdown: any[];
}) {
  const { dateRange, summary, monthlyBreakdown, expenseBreakdown } = data;
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();

  // ── Header ──
  addPdfHeader(doc, "Financial & Business Analytics Report", dateRange);

  let curY = 54;

  // ── KPI Summary Cards ──
  curY = addSectionTitle(doc, "Executive Summary", curY);

  const kpis = [
    { label: "Total Revenue", value: formatPrice(summary.totalIncome), color: EMERALD },
    { label: "Total Expenses", value: formatPrice(summary.totalExpense), color: ROSE },
    { label: summary.netProfit >= 0 ? "Net Profit" : "Net Loss", value: formatPrice(Math.abs(summary.netProfit)), color: summary.netProfit >= 0 ? EMERALD : ROSE },
    { label: "Profit Margin", value: `${summary.profitMargin.toFixed(1)}%`, color: GOLD },
    { label: "Total Orders", value: String(summary.totalOrdersCount), color: WHITE },
    { label: "Avg. Order Value", value: formatPrice(Math.round(summary.aov)), color: WHITE },
  ];

  const cardW = (pageW - 28 - 10) / 3;
  kpis.forEach((kpi, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = 14 + col * (cardW + 5);
    const y = curY + row * 22;
    doc.setFillColor(...DARK);
    doc.roundedRect(x, y, cardW, 18, 2, 2, "F");
    doc.setTextColor(...DIM);
    doc.setFontSize(7);
    doc.setFont("helvetica", "normal");
    doc.text(kpi.label.toUpperCase(), x + 4, y + 6);
    doc.setTextColor(...kpi.color);
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text(kpi.value, x + 4, y + 14);
  });

  curY += Math.ceil(kpis.length / 3) * 22 + 8;

  // ── Monthly Breakdown Table ──
  curY = addSectionTitle(doc, "Monthly Performance Breakdown", curY);

  autoTable(doc, {
    startY: curY,
    head: [["Month", "Revenue (PKR)", "Expenses (PKR)", "Net Profit/Loss", "Margin %", "Orders"]],
    body: monthlyBreakdown.map((m) => [
      m.monthName,
      formatPrice(m.revenue),
      formatPrice(m.expenses),
      formatPrice(m.profit),
      `${m.margin}%`,
      m.orders,
    ]),
    theme: "plain",
    styles: { fontSize: 8, cellPadding: 3, textColor: WHITE, fillColor: DARKER },
    headStyles: { fillColor: DARK, textColor: GOLD, fontStyle: "bold", fontSize: 7 },
    alternateRowStyles: { fillColor: [12, 12, 15] as [number, number, number] },
    margin: { left: 14, right: 14 },
    didDrawCell: (data) => {
      if (data.section === "body" && data.column.index === 3) {
        const val = monthlyBreakdown[data.row.index]?.profit ?? 0;
        doc.setTextColor(...(val >= 0 ? EMERALD : ROSE));
        doc.setFontSize(8);
        if (data.cell.text.length > 0) {
          const paddingLeft = typeof data.cell.padding === "function" ? (data.cell as any).padding("left") || 0 : 0;
          doc.text(data.cell.text[0] || "", data.cell.x + paddingLeft, data.cell.y + data.cell.height / 2 + 1, { baseline: "middle" });
        }
      }
    },
  });

  curY = (doc as any).lastAutoTable.finalY + 10;

  // ── Expense Categories ──
  if (expenseBreakdown.length > 0) {
    if (curY > 220) { doc.addPage(); curY = 20; }
    curY = addSectionTitle(doc, "Expense Category Distribution", curY);

    autoTable(doc, {
      startY: curY,
      head: [["Category", "Amount (PKR)", "Share (%)"]],
      body: expenseBreakdown.map((cat) => [
        cat.categoryName,
        formatPrice(cat.amount),
        `${cat.percentage.toFixed(1)}%`,
      ]),
      theme: "plain",
      styles: { fontSize: 8, cellPadding: 3, textColor: WHITE, fillColor: DARKER },
      headStyles: { fillColor: DARK, textColor: GOLD, fontStyle: "bold", fontSize: 7 },
      alternateRowStyles: { fillColor: [12, 12, 15] as [number, number, number] },
      margin: { left: 14, right: 14 },
    });

    curY = (doc as any).lastAutoTable.finalY + 8;
  }

  // ── Footer on all pages ──
  const totalPages = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFillColor(...DARKER);
    doc.rect(0, doc.internal.pageSize.getHeight() - 10, pageW, 10, "F");
    doc.setFontSize(7);
    doc.setTextColor(...DIM);
    doc.text("VAROTY — Confidential Financial Report", 14, doc.internal.pageSize.getHeight() - 3.5);
    doc.text(`Page ${i} / ${totalPages}`, pageW - 14, doc.internal.pageSize.getHeight() - 3.5, { align: "right" });
  }

  doc.save(`VAROTY_Financial_Report_${dateRange}_${new Date().toISOString().split("T")[0]}.pdf`);
}
