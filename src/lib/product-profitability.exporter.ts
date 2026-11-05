import { formatPrice } from "./products";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

// ── CSV ──────────────────────────────────────────────────────────────────────

export function exportProductProfitabilityCSV(data: {
  dateRange: string;
  summary: any;
  products: any[];
}) {
  const { dateRange, summary, products } = data;
  const nowStr = new Date().toLocaleString();

  const lines: string[] = [];

  // Title & Metadata
  lines.push(`VAROTY PRODUCT PROFITABILITY & COGS REPORT`);
  lines.push(`Generated At,${nowStr}`);
  lines.push(`Report Period,${dateRange.toUpperCase().replace("_", " ")}`);
  lines.push(``);

  // Summary KPIs
  lines.push(`PRODUCT PROFITABILITY SUMMARY`);
  lines.push(`Metric,Value`);
  lines.push(`Total Product Revenue,${summary.totalProductRevenue}`);
  lines.push(`Total COGS,${summary.totalCOGS}`);
  lines.push(`Total Gross Profit,${summary.totalGrossProfit}`);
  lines.push(`Average Gross Margin %,${summary.avgGrossMargin.toFixed(2)}%`);
  lines.push(`Missing Cost Products Count,${summary.missingCostCount}`);
  lines.push(``);

  // Products Table
  lines.push(`PRODUCT PERFORMANCE TABLE`);
  lines.push(`Product Name,Category,Gender,Selling Price (PKR),Cost Price (PKR),Units Sold,Total Revenue (PKR),Total COGS (PKR),Gross Profit / Loss (PKR),Gross Margin %`);

  products.forEach((p) => {
    const costStr = p.hasCostData ? p.costPrice : "Cost Data Unavailable";
    const cogsStr = p.hasCostData ? p.cogs : "N/A";
    const profitStr = p.hasCostData ? p.grossProfit : "N/A";
    const marginStr = p.hasCostData && p.grossMargin != null ? `${p.grossMargin.toFixed(2)}%` : "N/A";

    lines.push(
      `"${p.productName}","${p.category}","${p.gender}",${p.sellingPrice},"${costStr}",${p.unitsSold},${p.revenue},"${cogsStr}","${profitStr}","${marginStr}"`
    );
  });

  const csvContent = lines.join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute(
    "download",
    `VAROTY_Product_Profitability_${dateRange}_${new Date().toISOString().split("T")[0]}.csv`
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
  doc.setFillColor(...DARKER);
  doc.rect(0, 0, pageW, 42, "F");
  doc.setFillColor(...GOLD);
  doc.rect(0, 0, 4, 42, "F");
  doc.setTextColor(...GOLD);
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text("VAROTY", 14, 16);
  doc.setTextColor(...WHITE);
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(title, 14, 26);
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

export function exportProductProfitabilityPDF(data: {
  dateRange: string;
  summary: any;
  products: any[];
}) {
  const { dateRange, summary, products } = data;
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();

  // ── Header ──
  addPdfHeader(doc, "Product Profitability & COGS Report", dateRange);

  let curY = 54;

  // ── KPI Cards ──
  curY = addSectionTitle(doc, "Profitability Summary", curY);

  const kpis = [
    { label: "Total Product Revenue", value: formatPrice(summary.totalProductRevenue), color: EMERALD },
    { label: "Total COGS", value: formatPrice(summary.totalCOGS), color: ROSE },
    { label: summary.totalGrossProfit >= 0 ? "Total Gross Profit" : "Total Gross Loss", value: formatPrice(Math.abs(summary.totalGrossProfit)), color: summary.totalGrossProfit >= 0 ? EMERALD : ROSE },
    { label: "Avg. Gross Margin", value: `${summary.avgGrossMargin.toFixed(1)}%`, color: GOLD },
    { label: "Products Analyzed", value: String(products.length), color: WHITE },
    { label: "Missing Cost Data", value: String(summary.missingCostCount), color: summary.missingCostCount > 0 ? [251, 191, 36] as [number, number, number] : WHITE },
  ];

  const cardW = (pageW - 28 - 25) / 6;
  kpis.forEach((kpi, i) => {
    const x = 14 + i * (cardW + 5);
    doc.setFillColor(...DARK);
    doc.roundedRect(x, curY, cardW, 18, 2, 2, "F");
    doc.setTextColor(...DIM);
    doc.setFontSize(6.5);
    doc.setFont("helvetica", "normal");
    doc.text(kpi.label.toUpperCase(), x + 3, curY + 6);
    doc.setTextColor(...kpi.color);
    doc.setFontSize(9);
    doc.setFont("helvetica", "bold");
    doc.text(kpi.value, x + 3, curY + 14);
  });

  curY += 26;

  // ── Products Table ──
  curY = addSectionTitle(doc, "Product Performance Ledger", curY);

  autoTable(doc, {
    startY: curY,
    head: [["Product", "Category", "Gender", "Sell Price", "Cost Price", "Units", "Revenue", "COGS", "Gross Profit/Loss", "Margin %"]],
    body: products.map((p) => [
      p.productName,
      p.category,
      p.gender,
      formatPrice(p.sellingPrice),
      p.hasCostData ? formatPrice(p.costPrice) : "—",
      p.unitsSold,
      formatPrice(p.revenue),
      p.hasCostData ? formatPrice(p.cogs) : "—",
      p.hasCostData ? formatPrice(p.grossProfit) : "—",
      p.hasCostData && p.grossMargin != null ? `${p.grossMargin.toFixed(1)}%` : "—",
    ]),
    theme: "plain",
    styles: { fontSize: 7.5, cellPadding: 2.5, textColor: WHITE, fillColor: DARKER },
    headStyles: { fillColor: DARK, textColor: GOLD, fontStyle: "bold", fontSize: 7 },
    alternateRowStyles: { fillColor: [12, 12, 15] as [number, number, number] },
    margin: { left: 14, right: 14 },
    didDrawCell: (data) => {
      if (data.section === "body" && data.column.index === 8 && products[data.row.index]?.hasCostData) {
        const val = products[data.row.index]?.grossProfit ?? 0;
        doc.setTextColor(...(val >= 0 ? EMERALD : ROSE));
        doc.setFontSize(7.5);
        if (data.cell.text.length > 0) {
          const paddingLeft = typeof data.cell.padding === "function" ? (data.cell as any).padding("left") || 0 : 0;
          doc.text(data.cell.text[0] || "", data.cell.x + paddingLeft, data.cell.y + data.cell.height / 2 + 1, { baseline: "middle" });
        }
      }
      if (data.section === "body" && data.column.index === 9 && products[data.row.index]?.hasCostData) {
        const val = products[data.row.index]?.grossProfit ?? 0;
        doc.setTextColor(...(val >= 0 ? GOLD : ROSE));
        doc.setFontSize(7.5);
        if (data.cell.text.length > 0) {
          const paddingLeft = typeof data.cell.padding === "function" ? (data.cell as any).padding("left") || 0 : 0;
          doc.text(data.cell.text[0] || "", data.cell.x + paddingLeft, data.cell.y + data.cell.height / 2 + 1, { baseline: "middle" });
        }
      }
    },
  });

  // ── Footer ──
  const totalPages = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFillColor(...DARKER);
    doc.rect(0, doc.internal.pageSize.getHeight() - 10, pageW, 10, "F");
    doc.setFontSize(7);
    doc.setTextColor(...DIM);
    doc.text("VAROTY — Confidential Product Analytics Report", 14, doc.internal.pageSize.getHeight() - 3.5);
    doc.text(`Page ${i} / ${totalPages}`, pageW - 14, doc.internal.pageSize.getHeight() - 3.5, { align: "right" });
  }

  doc.save(`VAROTY_Product_Profitability_${dateRange}_${new Date().toISOString().split("T")[0]}.pdf`);
}
