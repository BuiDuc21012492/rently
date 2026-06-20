import type { ReactNode } from "react";
import { AdminSidebar } from "@/layouts/AdminSidebar";

type AdminLayoutProps = {
  children: ReactNode;
};

export default function AdminLayout({ children }: AdminLayoutProps) {
  return (
    <div className="min-h-screen bg-brand-background text-brand-text">
      <AdminSidebar />
      <main>{children}</main>
    </div>
  );
}
