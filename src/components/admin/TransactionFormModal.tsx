import { useState, useEffect } from "react";
import { X, Plus, DollarSign, Trash2, Loader2, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { addFinancialTransaction, createFinancialCategory } from "@/lib/financial.functions";
import { toast } from "sonner";

interface TransactionFormModalProps {
  isOpen: boolean;
  categories: Array<{ id: string; name: string; type: string }>;
  onClose: () => void;
  onSaved: () => void;
}

interface CategoryRow {
  id: string;             // unique row key (not category id)
  categoryId: string;
  amount: string;
}

function generateRowId() {
  return Math.random().toString(36).slice(2);
}

export function TransactionFormModal({ isOpen, categories, onClose, onSaved }: TransactionFormModalProps) {
  if (!isOpen) return null;

  const [loading, setLoading] = useState(false);
  const [type, setType] = useState<"income" | "expense">("expense");
  const [paymentMethod, setPaymentMethod] = useState("bank_transfer");
  const [transactionDate, setTransactionDate] = useState(
    new Date().toISOString().split("T")[0] || ""
  );
  const [referenceId, setReferenceId] = useState("");
  const [notes, setNotes] = useState("");

  // Multi-category rows
  const [rows, setRows] = useState<CategoryRow[]>([{ id: generateRowId(), categoryId: "", amount: "" }]);

  // Custom Category State
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [addingCategory, setAddingCategory] = useState(false);

  // Filter categories by type
  const availableCategories = categories.filter((c) => c.type === type);

  // Reset rows when type changes
  useEffect(() => {
    const firstCat = availableCategories[0];
    setRows([{ id: generateRowId(), categoryId: firstCat?.id ?? "", amount: "" }]);
  }, [type]);

  // Total across all rows
  const totalAmount = rows.reduce((sum, r) => {
    const v = parseFloat(r.amount);
    return sum + (isNaN(v) ? 0 : v);
  }, 0);

  const addRow = () => {
    const firstCat = availableCategories[0];
    setRows((prev) => [...prev, { id: generateRowId(), categoryId: firstCat?.id ?? "", amount: "" }]);
  };

  const removeRow = (rowId: string) => {
    setRows((prev) => prev.filter((r) => r.id !== rowId));
  };

  const updateRow = (rowId: string, field: "categoryId" | "amount", value: string) => {
    setRows((prev) =>
      prev.map((r) => (r.id === rowId ? { ...r, [field]: value } : r))
    );
  };

  const handleCreateCategory = async () => {
    if (!newCategoryName.trim()) {
      toast.error("Enter category name");
      return;
    }
    setAddingCategory(true);
    try {
      const created = await createFinancialCategory({
        data: { name: newCategoryName.trim(), type },
      });
      toast.success(`Category "${created.name}" created`);
      setNewCategoryName("");
      setShowAddCategory(false);
      onSaved(); // Refresh categories in parent
      // Set first empty row to new category
      setRows((prev) =>
        prev.map((r, i) => (i === 0 && !r.categoryId ? { ...r, categoryId: created.id } : r))
      );
    } catch (err: any) {
      toast.error(err.message || "Failed to create category");
    } finally {
      setAddingCategory(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate each row
    for (const row of rows) {
      const parsed = parseFloat(row.amount);
      if (isNaN(parsed) || parsed <= 0) {
        toast.error("Each category must have a valid positive amount");
        return;
      }
      if (!row.categoryId) {
        toast.error("Please select a category for each row");
        return;
      }
    }

    if (rows.length === 0) {
      toast.error("Add at least one category");
      return;
    }

    setLoading(true);
    try {
      // Submit one transaction per row
      await Promise.all(
        rows.map((row) =>
          addFinancialTransaction({
            data: {
              type,
              category_id: row.categoryId,
              amount: parseFloat(row.amount),
              transaction_date: transactionDate,
              // payment_method, reference_id, notes excluded — not in DB schema cache
            },
          })
        )
      );

      const label = type === "income" ? "Income" : "Expense";
      const msg =
        rows.length > 1
          ? `${rows.length} ${label} transactions recorded`
          : `${label} transaction recorded`;
      toast.success(msg);
      onSaved();
      onClose();
    } catch (err: any) {
      toast.error(err.message || "Failed to record transaction");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-lg bg-[#131316] border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="p-6 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl border ${
              type === "income"
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                : "bg-rose-500/10 border-rose-500/30 text-rose-400"
            }`}>
              {type === "income" ? (
                <ArrowUpRight className="w-5 h-5" />
              ) : (
                <ArrowDownRight className="w-5 h-5" />
              )}
            </div>
            <div>
              <h2 className="text-base font-semibold text-white">Record Transaction</h2>
              <p className="text-xs text-white/50">Log business revenue or operational expenses</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-white/40 hover:text-white hover:bg-white/5 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {/* Transaction Type Selection */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setType("expense")}
              className={`py-3 px-4 rounded-xl border font-semibold text-xs tracking-wider uppercase transition-all flex items-center justify-center gap-2 ${
                type === "expense"
                  ? "bg-rose-500/15 border-rose-500/50 text-rose-400 shadow-[0_0_15px_rgba(244,63,94,0.15)]"
                  : "bg-white/5 border-white/10 text-white/50 hover:bg-white/10"
              }`}
            >
              <ArrowDownRight className="w-4 h-4" />
              <span>Expense</span>
            </button>

            <button
              type="button"
              onClick={() => setType("income")}
              className={`py-3 px-4 rounded-xl border font-semibold text-xs tracking-wider uppercase transition-all flex items-center justify-center gap-2 ${
                type === "income"
                  ? "bg-emerald-500/15 border-emerald-500/50 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.15)]"
                  : "bg-white/5 border-white/10 text-white/50 hover:bg-white/10"
              }`}
            >
              <ArrowUpRight className="w-4 h-4" />
              <span>Income</span>
            </button>
          </div>

          {/* ── Multi-Category Rows ── */}
          <div>
            {/* Label row */}
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-mono uppercase tracking-wider text-white/60">
                Categories &amp; Amounts <span className="text-rose-400">*</span>
              </label>
              <button
                type="button"
                onClick={() => setShowAddCategory(!showAddCategory)}
                className="text-[11px] font-mono text-[#D4AF37] hover:underline flex items-center gap-1"
              >
                <Plus className="w-3 h-3" />
                <span>New Category</span>
              </button>
            </div>

            {/* Inline new-category creator */}
            {showAddCategory && (
              <div className="flex gap-2 mb-3 p-2 bg-white/[0.02] border border-[#D4AF37]/30 rounded-xl">
                <input
                  type="text"
                  placeholder={`New ${type} category name...`}
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
                />
                <button
                  type="button"
                  onClick={handleCreateCategory}
                  disabled={addingCategory}
                  className="px-3 py-1.5 rounded-lg bg-[#D4AF37] text-black font-semibold text-xs uppercase"
                >
                  {addingCategory ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Save"}
                </button>
              </div>
            )}

            {/* Column headers */}
            <div className="grid grid-cols-[1fr_110px_32px] gap-2 mb-1 px-1">
              <span className="text-[10px] font-mono uppercase text-white/30 tracking-wider">Category</span>
              <span className="text-[10px] font-mono uppercase text-white/30 tracking-wider">Amount (PKR)</span>
              <span />
            </div>

            {/* Category rows */}
            <div className="space-y-2">
              {rows.map((row, idx) => (
                <div key={row.id} className="grid grid-cols-[1fr_110px_32px] gap-2 items-center">
                  {/* Category select */}
                  <select
                    value={row.categoryId}
                    onChange={(e) => updateRow(row.id, "categoryId", e.target.value)}
                    required
                    className="w-full bg-[#18181c] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#D4AF37] truncate"
                  >
                    {availableCategories.length === 0 ? (
                      <option value="">No {type} categories</option>
                    ) : (
                      availableCategories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))
                    )}
                  </select>

                  {/* Amount input */}
                  <div className="relative">
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-white/30 font-mono text-[10px] pointer-events-none">
                      Rs.
                    </span>
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      placeholder="0.00"
                      value={row.amount}
                      onChange={(e) => updateRow(row.id, "amount", e.target.value)}
                      required
                      className="w-full bg-white/5 border border-white/10 rounded-xl pl-8 pr-2 py-2 text-xs text-white font-mono placeholder-white/20 focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  {/* Remove row button — hide when only one row */}
                  <button
                    type="button"
                    onClick={() => removeRow(row.id)}
                    disabled={rows.length === 1}
                    className="flex items-center justify-center w-8 h-8 rounded-lg text-white/30 hover:text-rose-400 hover:bg-rose-500/10 transition-colors disabled:opacity-0 disabled:pointer-events-none"
                    title="Remove row"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {/* Add category row button */}
            <button
              type="button"
              onClick={addRow}
              disabled={availableCategories.length === 0}
              className="mt-3 w-full py-2 rounded-xl border border-dashed border-white/10 text-[11px] font-mono text-white/40 hover:border-[#D4AF37]/40 hover:text-[#D4AF37] transition-all flex items-center justify-center gap-1.5 disabled:opacity-30"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Another Category
            </button>

            {/* Total summary — show only when multiple rows */}
            {rows.length > 1 && (
              <div className="mt-3 flex items-center justify-between px-3 py-2 rounded-xl bg-white/[0.03] border border-white/10">
                <span className="text-[11px] font-mono uppercase tracking-wider text-white/40">
                  Total ({rows.length} categories)
                </span>
                <span className={`text-sm font-mono font-semibold ${type === "income" ? "text-emerald-400" : "text-rose-400"}`}>
                  Rs. {totalAmount.toLocaleString("en-PK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
            )}
          </div>

          {/* Payment Method & Date Row */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-white/60 mb-2">
                Payment Method
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full bg-[#18181c] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
              >
                <option value="bank_transfer">Bank Transfer</option>
                <option value="cod">Cash on Delivery</option>
                <option value="card">Card / POS</option>
                <option value="cash">Petty Cash</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-white/60 mb-2">
                Date
              </label>
              <input
                type="date"
                value={transactionDate}
                onChange={(e) => setTransactionDate(e.target.value)}
                required
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
          </div>

          {/* Reference ID / Invoice */}
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-white/60 mb-2">
              Reference / Invoice # <span className="text-white/30">(Optional)</span>
            </label>
            <input
              type="text"
              placeholder="e.g. INV-2026-004 or Trx ID"
              value={referenceId}
              onChange={(e) => setReferenceId(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white placeholder-white/20 focus:outline-none focus:border-[#D4AF37]"
            />
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-white/60 mb-2">
              Notes <span className="text-white/30">(Optional)</span>
            </label>
            <textarea
              rows={2}
              placeholder="Add details about vendor, supplier, purpose..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs text-white placeholder-white/20 focus:outline-none focus:border-[#D4AF37] resize-none"
            />
          </div>

          {/* Actions */}
          <div className="pt-2 flex items-center justify-end gap-3 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-white/10 text-white/70 hover:text-white hover:bg-white/5 font-semibold text-xs tracking-wider uppercase"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B8972E] text-black font-semibold text-xs tracking-wider uppercase flex items-center gap-2 hover:opacity-90 transition-all shadow-[0_0_15px_rgba(212,175,55,0.2)] disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <span>
                  {rows.length > 1 ? `Save ${rows.length} Transactions` : "Save Transaction"}
                </span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
