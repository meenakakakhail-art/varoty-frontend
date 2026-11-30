import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { getAdminOrders, updateAdminOrderStatus, deleteAdminOrder } from "@/lib/admin.functions";
import { supabase } from "@/integrations/supabase/client";
import { 
  ShoppingBag, 
  Search, 
  ChevronDown, 
  ChevronUp, 
  MapPin, 
  Phone, 
  Mail, 
  Tag, 
  Clock, 
  CheckCircle, 
  Truck, 
  Trash2,
  Filter,
  Loader2
} from "lucide-react";
import { formatPrice } from "@/lib/products";
import { toast } from "sonner";

import { AdminOrdersSkeleton } from "@/components/shared/Skeleton";

export const Route = createFileRoute("/234admin234/orders")({
  head: () => ({
    meta: [{ title: "Orders Management & Fulfillment — VAROTY Admin" }],
  }),
  component: AdminOrdersPage,
});

function AdminOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchOrdersList = async () => {
    try {
      setLoading(true);
      const data = await getAdminOrders();
      setOrders(data || []);
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrdersList();
  }, []);

  if (loading) {
    return <AdminOrdersSkeleton />;
  }

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    setUpdatingId(orderId);
    try {
      let success = false;

      // 1. Try server function first
      try {
        await updateAdminOrderStatus({ data: { id: orderId, status: newStatus } });
        success = true;
      } catch (serverErr: any) {
        console.warn("Server status update notice, attempting direct database update:", serverErr);
        // 2. Direct client update fallback
        const { error: clientErr } = await supabase
          .from("orders")
          .update({ status: newStatus })
          .eq("id", orderId);

        if (clientErr) {
          throw new Error(clientErr.message || serverErr.message);
        }
        success = true;
      }

      if (success) {
        toast.success(`Order status updated to ${newStatus}`);
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
        );
      }
    } catch (err: any) {
      console.error("Order status update failed:", err);
      toast.error(err.message || "Failed to update order status");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (orderId: string, orderNumber: string) => {
    if (!window.confirm(`Are you sure you want to delete order ${orderNumber}?`)) return;

    try {
      await deleteAdminOrder({ data: orderId });
      toast.success(`Order ${orderNumber} deleted`);
      setOrders((prev) => prev.filter((o) => o.id !== orderId));
    } catch (err: any) {
      toast.error(err.message || "Failed to delete order");
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedOrderId(expandedOrderId === id ? null : id);
  };

  const filteredOrders = orders.filter((o) => {
    const matchesSearch =
      o.order_number?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.phone?.includes(searchQuery) ||
      o.city?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || (o.status || "Pending").toLowerCase() === statusFilter.toLowerCase();

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-[#070709]">
      <AdminHeader
        title="Orders & Fulfillment"
        subtitle={`Tracking ${orders.length} client delivery dispatches`}
      />

      <div className="p-4 sm:p-6 md:p-8 space-y-4 sm:space-y-6 max-w-7xl">
        {/* Filter Controls Bar */}
        <div className="bg-[#131316] border border-white/10 rounded-2xl p-4 flex flex-col sm:flex-row gap-4 justify-between items-center">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by order #, client, phone, city..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#D4AF37]"
            />
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <Filter className="w-4 h-4 text-white/40" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full sm:w-auto bg-[#1c1c21] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
            >
              <option value="all">All Orders ({orders.length})</option>
              <option value="pending">Pending</option>
              <option value="processing">Processing</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        {/* Orders List */}
        <div className="bg-[#131316] border border-white/10 rounded-2xl overflow-hidden shadow-xl">
          {loading ? (
            <div className="py-24 flex flex-col items-center justify-center text-white/50 space-y-3">
              <Loader2 className="w-6 h-6 animate-spin text-[#D4AF37]" />
              <p className="text-xs font-mono">Retrieving customer orders...</p>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="py-24 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white/30 mx-auto">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <p className="text-sm font-medium text-white">No orders matching criteria</p>
              <p className="text-xs text-white/40">New customer checkouts will appear here instantly</p>
            </div>
          ) : (
            <div 
              className="divide-y divide-white/5 overflow-y-auto h-[460px]"
              style={{ scrollbarWidth: "thin", scrollbarColor: "rgba(212,175,55,0.25) transparent" }}
            >
              {filteredOrders.map((order) => {
                const isExpanded = expandedOrderId === order.id;
                const items = Array.isArray(order.items) ? order.items : [];

                return (
                  <div key={order.id} className="transition-colors hover:bg-white/[0.01]">
                    {/* Header Row */}
                    <div className="p-4 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="flex items-start sm:items-center gap-4">
                        <button
                          onClick={() => toggleExpand(order.id)}
                          className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors shrink-0 mt-0.5 sm:mt-0"
                        >
                          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </button>

                        <div>
                          <div className="flex items-center gap-2.5">
                            <span className="font-mono font-bold text-white text-base">
                              {order.order_number}
                            </span>
                            <span className="text-xs text-white/40 font-mono">
                              · {new Date(order.created_at).toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-white/60 mt-1">
                            <span className="font-medium text-white">{order.full_name}</span>
                            <span className="text-white/40">·</span>
                            <span className="flex items-center gap-1">
                              <Phone className="w-3 h-3 text-white/40" />
                              {order.phone}
                            </span>
                            <span className="text-white/40">·</span>
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-white/40" />
                              {order.city}, {order.province}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Right controls */}
                      <div className="flex items-center gap-4 justify-between sm:justify-end">
                        <div className="text-right">
                          <p className="text-sm font-mono font-bold text-[#D4AF37]">
                            {formatPrice(order.total)}
                          </p>
                          <p className="text-[10px] text-white/40 font-mono uppercase">
                            Cash On Delivery
                          </p>
                        </div>

                        {/* Status Select */}
                        <div className="relative">
                          <select
                            disabled={updatingId === order.id}
                            value={order.status || "Pending"}
                            onChange={(e) => handleStatusChange(order.id, e.target.value)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-mono font-medium border focus:outline-none transition-colors ${
                              (order.status || "Pending") === "Delivered"
                                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                                : (order.status || "Pending") === "Shipped"
                                ? "bg-blue-500/10 text-blue-400 border-blue-500/30"
                                : (order.status || "Pending") === "Processing"
                                ? "bg-indigo-500/10 text-indigo-400 border-indigo-500/30"
                                : (order.status || "Pending") === "Cancelled"
                                ? "bg-rose-500/10 text-rose-400 border-rose-500/30"
                                : "bg-amber-500/10 text-amber-400 border-amber-500/30"
                            }`}
                          >
                            <option value="Pending">Pending</option>
                            <option value="Processing">Processing</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </div>

                        <button
                          onClick={() => handleDelete(order.id, order.order_number)}
                          className="p-2 text-white/30 hover:text-rose-400 rounded-lg hover:bg-rose-500/10 transition-colors"
                          title="Delete Order Record"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Expanded Detail Panel */}
                    {isExpanded && (
                      <div className="px-6 pb-6 pt-2 bg-white/[0.015] border-t border-white/5 space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                          {/* Items Breakdown */}
                          <div className="space-y-3">
                            <h4 className="text-xs font-mono uppercase tracking-wider text-white/50">
                              Order Items ({items.length})
                            </h4>
                            <div className="space-y-2 bg-black/40 rounded-xl p-4 border border-white/5">
                              {items.map((item: any, idx: number) => (
                                <div key={idx} className="flex items-center justify-between text-xs py-1 border-b border-white/5 last:border-0">
                                  <div>
                                    <p className="font-medium text-white">{item.name}</p>
                                    <p className="text-[11px] text-white/40">
                                      {item.size}ml · Qty: {item.qty}
                                    </p>
                                  </div>
                                  <p className="font-mono text-[#D4AF37]">
                                    {formatPrice(item.price * item.qty)}
                                  </p>
                                </div>
                              ))}
                              <div className="pt-2 flex justify-between text-xs font-medium text-white border-t border-white/10">
                                <span>Subtotal</span>
                                <span className="font-mono">{formatPrice(order.subtotal)}</span>
                              </div>
                              {order.coupon_code && (
                                <div className="flex justify-between text-xs text-emerald-400">
                                  <span>Coupon Discount ({order.coupon_code})</span>
                                  <span>Applied</span>
                                </div>
                              )}
                              <div className="flex justify-between text-xs text-white/60">
                                <span>COD Delivery Handling</span>
                                <span className="font-mono">{formatPrice(order.cod_fee ?? 250)}</span>
                              </div>
                              <div className="flex justify-between text-sm font-bold text-white pt-2 border-t border-white/10">
                                <span>Total Amount</span>
                                <span className="font-mono text-[#D4AF37]">{formatPrice(order.total)}</span>
                              </div>
                            </div>
                          </div>

                          {/* Shipping & Delivery Address */}
                          <div className="space-y-3">
                            <h4 className="text-xs font-mono uppercase tracking-wider text-white/50">
                              Delivery Destination
                            </h4>
                            <div className="bg-black/40 rounded-xl p-4 border border-white/5 space-y-2.5 text-xs text-white/80">
                              <p><span className="text-white/40 font-mono">Recipient:</span> {order.full_name}</p>
                              <p><span className="text-white/40 font-mono">Phone:</span> {order.phone}</p>
                              {order.email && <p><span className="text-white/40 font-mono">Email:</span> {order.email}</p>}
                              <p><span className="text-white/40 font-mono">Address:</span> {order.address}</p>
                              <p><span className="text-white/40 font-mono">Landmark / Near:</span> {order.nearby_sign || "None"}</p>
                              <p><span className="text-white/40 font-mono">City / Province:</span> {order.city}, {order.province}</p>
                              {order.notes && (
                                <p className="pt-2 border-t border-white/5 text-amber-400">
                                  <span className="font-mono text-white/40">Client Note:</span> {order.notes}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
