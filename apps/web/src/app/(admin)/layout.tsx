import type { ReactNode } from "react";
import { AdminGuard } from "../../components/admin/admin-guard";
import { AdminProvider } from "../../features/admin/admin-provider";
import { AdminShell } from "../../components/admin/admin-shell";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <AdminGuard>
      <AdminProvider>
        <AdminShell>{children}</AdminShell>
      </AdminProvider>
    </AdminGuard>
  );
}
