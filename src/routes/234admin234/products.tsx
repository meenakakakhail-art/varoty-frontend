import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/234admin234/products")({
  component: AdminProductsLayout,
});

function AdminProductsLayout() {
  return <Outlet />;
}
