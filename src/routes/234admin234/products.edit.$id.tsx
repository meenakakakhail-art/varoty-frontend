import { createFileRoute, useParams } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { ProductForm } from "@/components/admin/ProductForm";
import { getAdminProductById } from "@/lib/admin.functions";
import { Loader2, AlertCircle } from "lucide-react";

export const Route = createFileRoute("/234admin234/products/edit/$id")({
  head: () => ({
    meta: [{ title: "Edit Fragrance — VAROTY Admin" }],
  }),
  component: EditProductPage,
});

function EditProductPage() {
  const { id } = useParams({ from: "/234admin234/products/edit/$id" });
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const data = await getAdminProductById({ data: id });
        setProduct(data);
      } catch (err: any) {
        setError(err.message || "Failed to load product details");
      } finally {
        setLoading(false);
      }
    }
    if (id) {
      load();
    }
  }, [id]);

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-[#070709]">
      <AdminHeader
        title={product ? `Edit "${product.name}"` : "Edit Fragrance"}
        subtitle="Modify formulas, prices, visual assets, and inventory"
      />

      <div className="p-6 md:p-8">
        {loading ? (
          <div className="py-24 flex flex-col items-center justify-center text-white/50 space-y-3">
            <Loader2 className="w-6 h-6 animate-spin text-[#D4AF37]" />
            <p className="text-xs font-mono">Retrieving fragrance specifications...</p>
          </div>
        ) : error ? (
          <div className="max-w-md mx-auto py-16 text-center space-y-4">
            <AlertCircle className="w-10 h-10 text-rose-400 mx-auto" />
            <p className="text-sm text-white font-medium">{error}</p>
            <a
              href="/234admin234/products"
              className="inline-block px-4 py-2 rounded-xl bg-white/10 text-white text-xs"
            >
              Back to Products
            </a>
          </div>
        ) : (
          <ProductForm initialData={product} isEditing={true} />
        )}
      </div>
    </div>
  );
}
