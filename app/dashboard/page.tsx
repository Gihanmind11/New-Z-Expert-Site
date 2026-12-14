import StoreProvider from "@/components/StoreProvider";
import { AdminDashboard } from "@/components/AdminDashboard";

export default function AdminDashboardPage() {
  return (
    <StoreProvider>
      <AdminDashboard />
    </StoreProvider>
  );
}
