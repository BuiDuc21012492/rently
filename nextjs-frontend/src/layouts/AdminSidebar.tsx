import Link from "next/link";
import { ADMIN_NAV_ITEMS, UI_MESSAGES } from "@/constants/app.constant";

export function AdminSidebar() {
  return (
    <aside className="border-b border-brand-border bg-brand-surface px-4 py-4">
      <div className="mx-auto flex max-w-6xl items-center gap-6">
        <span className="font-semibold text-brand-primary">{UI_MESSAGES.appName}</span>
        <nav className="flex gap-4">
          {ADMIN_NAV_ITEMS.map((item) => (
            <Link className="text-sm text-brand-text" href={item.href} key={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </aside>
  );
}
