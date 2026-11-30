import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { getAdminCustomers, type CustomerSummary } from "@/lib/admin.functions";
import { 
  Users, 
  Search, 
  Mail, 
  Phone, 
  MapPin, 
  ShoppingBag, 
  DollarSign, 
  Calendar,
  Loader2
} from "lucide-react";
import { formatPrice } from "@/lib/products";
import { toast } from "sonner";

export const Route = createFileRoute("/234admin234/customers")({
  head: () => ({
    meta: [{ title: "Clients & Customer Directory — VAROTY Admin" }],
  }),
  component: AdminCustomersPage,
});

import { AdminCustomersSkeleton } from "@/components/shared/Skeleton";

function AdminCustomersPage() {
  const [customers, setCustomers] = useState<CustomerSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const data = await getAdminCustomers();
        setCustomers(data || []);
      } catch (err: any) {
        console.error(err);
        toast.error(err.message || "Failed to load customers");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return <AdminCustomersSkeleton />;
  }

  const filteredCustomers = customers.filter((c) =>
    c.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.phone?.includes(searchQuery) ||
    c.city?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalSpentAll = customers.reduce((sum, c) => sum + c.totalSpent, 0);
  const avgSpent = customers.length > 0 ? Math.round(totalSpentAll / customers.length) : 0;

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-[#070709]">
      <AdminHeader
        title="Clientele Directory"
        subtitle={`Directory of ${customers.length} registered and checkout clients`}
      />

      <div className="p-4 sm:p-6 md:p-8 space-y-4 sm:space-y-6 max-w-7xl">
        {/* Quick Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-[#131316] border border-white/10 rounded-2xl p-5">
            <p className="text-xs font-mono uppercase text-white/50">Total Buyers</p>
            <p className="text-2xl font-serif font-bold text-white mt-1">{customers.length}</p>
          </div>
          <div className="bg-[#131316] border border-white/10 rounded-2xl p-5">
            <p className="text-xs font-mono uppercase text-white/50">Average Client Value</p>
            <p className="text-2xl font-serif font-bold text-[#D4AF37] mt-1">{formatPrice(avgSpent)}</p>
          </div>
          <div className="bg-[#131316] border border-white/10 rounded-2xl p-5">
            <p className="text-xs font-mono uppercase text-white/50">Cumulative Spend</p>
            <p className="text-2xl font-serif font-bold text-emerald-400 mt-1">{formatPrice(totalSpentAll)}</p>
          </div>
        </div>

        {/* Search Bar */}
        <div className="bg-[#131316] border border-white/10 rounded-2xl p-4 flex justify-between items-center">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by client name, phone, city..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#D4AF37]"
            />
          </div>

          <span className="text-xs font-mono text-white/40 hidden sm:inline">
            Showing {filteredCustomers.length} clients
          </span>
        </div>

        {/* Customers Table */}
        <div className="bg-[#131316] border border-white/10 rounded-2xl overflow-hidden shadow-xl">
          {loading ? (
            <div className="py-24 flex flex-col items-center justify-center text-white/50 space-y-3">
              <Loader2 className="w-6 h-6 animate-spin text-[#D4AF37]" />
              <p className="text-xs font-mono">Loading client database...</p>
            </div>
          ) : filteredCustomers.length === 0 ? (
            <div className="py-24 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white/30 mx-auto">
                <Users className="w-6 h-6" />
              </div>
              <p className="text-sm font-medium text-white">No customers found</p>
              <p className="text-xs text-white/40">Customers will be listed as orders are placed</p>
            </div>
          ) : (
            <div>
              {/* Fixed header */}
              <table className="w-full text-left text-xs table-fixed">
                <colgroup>
                  <col style={{ width: "22%" }} />
                  <col style={{ width: "25%" }} />
                  <col style={{ width: "14%" }} />
                  <col style={{ width: "14%" }} />
                  <col style={{ width: "14%" }} />
                  <col style={{ width: "11%" }} />
                </colgroup>
                <thead className="bg-white/[0.02] border-b border-white/10 text-white/50 font-mono uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="px-6 py-4">Client Name</th>
                    <th className="px-6 py-4">Contact Info</th>
                    <th className="px-6 py-4">City</th>
                    <th className="px-6 py-4">Total Orders</th>
                    <th className="px-6 py-4">Lifetime Spend</th>
                    <th className="px-6 py-4">Last Order</th>
                  </tr>
                </thead>
              </table>
              {/* Scrollable body — fixed to 5 rows (~280px) */}
              <div
                className="overflow-y-auto overflow-x-hidden"
                style={{ maxHeight: "280px", scrollbarWidth: "thin", scrollbarColor: "rgba(212,175,55,0.25) transparent" }}
              >
                <table className="w-full text-left text-xs table-fixed">
                  <colgroup>
                    <col style={{ width: "22%" }} />
                    <col style={{ width: "25%" }} />
                    <col style={{ width: "14%" }} />
                    <col style={{ width: "14%" }} />
                    <col style={{ width: "14%" }} />
                    <col style={{ width: "11%" }} />
                  </colgroup>
                  <tbody className="divide-y divide-white/5">
                    {filteredCustomers.map((c) => (
                      <tr key={c.id} className="hover:bg-white/[0.02] transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center font-serif text-white font-bold text-xs shrink-0">
                              {c.name && c.name.length > 0 ? c.name.charAt(0).toUpperCase() : "C"}
                            </div>
                            <span className="font-medium text-white text-sm truncate">{c.name || "Guest Customer"}</span>
                          </div>
                        </td>

                        <td className="px-6 py-4 space-y-0.5">
                          <p className="text-white flex items-center gap-1.5 font-mono">
                            <Phone className="w-3 h-3 text-white/40 shrink-0" />
                            <span className="truncate">{c.phone || "—"}</span>
                          </p>
                          {c.email && (
                            <p className="text-[11px] text-white/50 flex items-center gap-1.5">
                              <Mail className="w-3 h-3 text-white/40 shrink-0" />
                              <span className="truncate">{c.email}</span>
                            </p>
                          )}
                        </td>

                        <td className="px-6 py-4 text-white/70 truncate">
                          {c.city || "—"}
                        </td>

                        <td className="px-6 py-4 font-mono font-medium text-white">
                          <span className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-xs">
                            {c.totalOrders} {c.totalOrders === 1 ? "order" : "orders"}
                          </span>
                        </td>

                        <td className="px-6 py-4 font-mono font-bold text-[#D4AF37]">
                          {formatPrice(c.totalSpent)}
                        </td>

                        <td className="px-6 py-4 font-mono text-white/40">
                          {new Date(c.lastOrderDate).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
