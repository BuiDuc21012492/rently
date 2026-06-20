import type { ReactNode } from "react";
import { Footer } from "@/layouts/Footer";
import { Header } from "@/layouts/Header";

type MainLayoutProps = {
  children: ReactNode;
};

export default function MainLayout({ children }: MainLayoutProps) {
  return (
    <div className="min-h-screen bg-brand-background text-brand-text">
      <Header />
      <main>{children}</main>
      <Footer />
    </div>
  );
}
