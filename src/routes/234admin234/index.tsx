import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { StatCard } from "@/components/admin/StatCard";
import { RevenueTrajectoryChart } from "@/components/admin/RevenueTrajectoryChart";
import { getAdminDashboardStats } from "@/lib/admin.functions";
import { 
  DollarSign, 
  ShoppingBag, 
  Package, 
  Users, 
  TrendingUp, 
  Plus, 
  Tag, 
  ExternalLink,
  Clock, 
  CheckCircle2, 
  AlertTriangle,
  RefreshCw,
  Loader2,
  BarChart3,
  Sparkles,
  Receipt,
  LayoutDashboard
} from "lucide-react";
import { formatPrice, products as staticProducts } from "@/lib/products";
import { isSupabaseConfigured } from "@/lib/supabase";
import { toast } from "sonner";

import { AdminDashboardSkeleton } from "@/components/shared/Skeleton";

export const Route = createFileRoute("/234admin234/")({
  head: () => ({
    meta: [{ title: "VAROTY — Executive Dashboard" }],
  }),
  component: AdminDashboardOverview,
});

let cachedDashboardStats: any = null;

function AdminDashboardOverview() {
  const [stats, setStats] = useState<any>(cachedDashboardStats);
  const [loading, setLoading] = useState(!cachedDashboardStats);
  const [refreshing, setRefreshing] = useState(false);

  const fetchStats = async () => {
    if (!isSupabaseConfigured()) {
      const fallbackStats = {
        totalRevenue: 0,
        totalOrders: 0,
        pendingOrders: 0,
        deliveredOrders: 0,
        totalProducts: staticProducts.length,
        lowStockProducts: staticProducts.filter((p) => (p.stock ?? 100) < 15).length,
        totalCustomers: 0,
        recentOrders: [],
        last7Days: [],
        last30Days: [],
        last12Months: [],
      };
      cachedDashboardStats = fallbackStats;
      setStats(fallbackStats);
      setLoading(false);
      setRefreshing(false);
      return;
    }

    try {
      const data = await getAdminDashboardStats();
      cachedDashboardStats = data;
      setStats(data);
    } catch (err) {
      console.error(err);
      if (!cachedDashboardStats) {
        toast.error("Failed to load dashboard data");
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return <AdminDashboardSkeleton />;
  }

  const handleRefresh = () => {
    setRefreshing(true);
    fetchStats();
  };

  const getStatusBadge = (status: string) => {
    switch (status?.toLowerCase()) {
      case "delivered":
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/30";
      case "shipped":
        return "bg-blue-500/10 text-blue-400 border-blue-500/30";
      case "processing":
        return "bg-indigo-500/10 text-indigo-400 border-indigo-500/30";
      case "cancelled":
        return "bg-rose-500/10 text-rose-400 border-rose-500/30";
      default:
        return "bg-amber-500/10 text-amber-400 border-amber-500/30";
    }
  };

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-[#070709]">
      <AdminHeader
        title="Dashboard Overview"
        subtitle="Real-time sales, order lifecycle, and inventory intelligence"
        actions={
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-white/70 hover:text-white hover:bg-white/10 transition-colors flex items-center gap-1.5 text-xs font-mono"
            title="Refresh Data"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin text-[#D4AF37]" : ""}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        }
      />



      <div className="p-4 sm:p-6 md:p-8 space-y-6 sm:space-y-8 max-w-7xl">
        {/* Metric Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          <StatCard
            title="Total Revenue"
            value={stats ? formatPrice(stats.totalRevenue) : "..."}
            subtext="All gross sales recorded"
            icon={DollarSign}
            badge="Live"
            badgeType="positive"
          />

          <StatCard
            title="Total Orders"
            value={stats ? stats.totalOrders : "..."}
            subtext={`${stats?.pendingOrders ?? 0} pending fulfillment`}
            icon={ShoppingBag}
            badge={`${stats?.deliveredOrders ?? 0} Delivered`}
            badgeType="neutral"
          />

          <StatCard
            title="Fragrance Catalog"
            value={stats ? stats.totalProducts : "..."}
            subtext={stats?.lowStockProducts > 0 ? `${stats.lowStockProducts} item(s) low stock` : "Optimal stock levels"}
            icon={Package}
            badge={stats?.lowStockProducts > 0 ? "Check Stock" : "Healthy"}
            badgeType={stats?.lowStockProducts > 0 ? "warning" : "positive"}
          />

          <StatCard
            title="Total Customers"
            value={stats ? stats.totalCustomers : "..."}
            subtext="Unique buyer profiles"
            icon={Users}
            badge="Direct"
            badgeType="neutral"
          />
        </div>

        {/* Revenue Trajectory & Performance Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8">
            <RevenueTrajectoryChart
              last7Days={stats?.last7Days}
              last30Days={stats?.last30Days}
              last12Months={stats?.last12Months}
            />
          </div>

          {/* Quick Actions & Short Cuts */}
          <div className="lg:col-span-4 bg-[#131316] border border-white/10 rounded-2xl p-6 space-y-5 flex flex-col justify-between">
            <div className="space-y-4">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-white font-mono border-b border-white/10 pb-3">
                Command Shortcuts
              </h3>

              <div className="space-y-2.5">
                <Link
                  to="/234admin234/products/add"
                  className="w-full flex items-center justify-between p-3.5 rounded-xl bg-white/5 border border-white/10 hover:border-[#D4AF37]/50 hover:bg-[#D4AF37]/10 transition-all text-white group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#D4AF37]/20 border border-[#D4AF37]/30 flex items-center justify-center text-[#D4AF37]">
                      <Plus className="w-4 h-4" />
                    </div>
                    <div className="text-left">
                      <p className="text-xs font-semibold text-white">Add New Product</p>
                      <p className="text-[10px] text-white/40">Publish a new fragrance creation</p>
                    </div>
                  </div>
                  <span className="text-xs font-mono text-[#D4AF37] opacity-0 group-hover:opacity-100 transition-opacity">→</span>
                </Link>

                <Link
                  to="/234admin234/coupons"
                  className="w-full flex items-center justify-between p-3.5 rounded-xl bg-white/5 border border-white/10 hover:border-white/30 hover:bg-white/[0.08] transition-all text-white group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                      <Tag className="w-4 h-4" />
                    </div>
                    <div className="text-left">
                      <p className="text-xs font-semibold text-white">Manage Coupons</p>
                      <p className="text-[10px] text-white/40">Create promo codes & sales</p>
                    </div>
                  </div>
                  <span className="text-xs font-mono text-white/50 opacity-0 group-hover:opacity-100 transition-opacity">→</span>
                </Link>

                <Link
                  to="/234admin234/orders"
                  className="w-full flex items-center justify-between p-3.5 rounded-xl bg-white/5 border border-white/10 hover:border-white/30 hover:bg-white/[0.08] transition-all text-white group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400">
                      <ShoppingBag className="w-4 h-4" />
                    </div>
                    <div className="text-left">
                      <p className="text-xs font-semibold text-white">Process Orders</p>
                      <p className="text-[10px] text-white/40">Update statuses & customer info</p>
                    </div>
                  </div>
                  <span className="text-xs font-mono text-white/50 opacity-0 group-hover:opacity-100 transition-opacity">→</span>
                </Link>
              </div>
            </div>

          </div>
        </div>

        {/* Recent Orders Section */}
        <div className="bg-[#131316] border border-white/10 rounded-2xl overflow-hidden shadow-xl">
          <div className="p-6 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-[#D4AF37]">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold uppercase tracking-wider text-white font-mono">
                  Recent Customer Orders
                </h3>
                <p className="text-xs text-white/40">Latest purchases awaiting fulfillment</p>
              </div>
            </div>

            <Link
              to="/234admin234/orders"
              className="text-xs font-mono text-[#D4AF37] hover:underline flex items-center gap-1"
            >
              <span>View All Orders ({stats?.totalOrders || 0})</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Fixed to 5 visible rows, scrollable beyond that */}
          <div className="overflow-x-auto overflow-y-auto max-h-[334px]" style={{ scrollbarWidth: "thin", scrollbarColor: "rgba(212,175,55,0.25) transparent" }}>
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 z-10 bg-[#131316] border-b border-white/10 text-white/50 font-mono uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="px-6 py-3.5">Order #</th>
                  <th className="px-6 py-3.5">Customer</th>
                  <th className="px-6 py-3.5">City</th>
                  <th className="px-6 py-3.5">Total Amount</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {stats?.recentOrders && stats.recentOrders.length > 0 ? (
                  stats.recentOrders.map((o: any) => (
                    <tr key={o.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="px-6 py-4 font-mono font-medium text-white">
                        {o.order_number}
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-medium text-white">{o.full_name}</p>
                        <p className="text-[11px] text-white/40">{o.phone}</p>
                      </td>
                      <td className="px-6 py-4 text-white/70">
                        {o.city || "—"}
                      </td>
                      <td className="px-6 py-4 font-mono font-semibold text-[#D4AF37]">
                        {formatPrice(o.total)}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-mono border ${getStatusBadge(o.status)}`}>
                          {o.status || "Pending"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-white/40 font-mono text-[11px]">
                        {new Date(o.created_at).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-white/40 font-mono">
                      No customer orders recorded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
