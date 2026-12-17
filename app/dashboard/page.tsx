import type { Metadata } from "next";
import StoreProvider from "@/components/StoreProvider";
import { AdminDashboard } from "@/components/AdminDashboard";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  description: "Manage Z-Expert Clothing products, orders, analytics and store settings.",
  robots: { index: false, follow: false },
};

export default function AdminDashboardPage() {
  return (
    <StoreProvider>
      <AdminDashboard />
    </StoreProvider>
  );
}
