import { createFileRoute } from "@tanstack/react-router";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { ProductForm } from "@/components/admin/ProductForm";

export const Route = createFileRoute("/234admin234/products/add")({
  head: () => ({
    meta: [{ title: "Create New Fragrance — VAROTY Admin" }],
  }),
  component: AddProductPage,
});

function AddProductPage() {
  return (
    <div className="flex-1 flex flex-col min-w-0 bg-[#070709]">
      <AdminHeader
        title="Create New Fragrance"
        subtitle="Craft and list a new bespoke creation in the catalog"
      />

      <div className="p-6 md:p-8">
        <ProductForm isEditing={false} />
      </div>
    </div>
  );
}
