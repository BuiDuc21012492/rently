import { UI_MESSAGES } from "@/constants/app.constant";

export function Footer() {
  return (
    <footer className="border-t border-brand-border bg-brand-surface px-4 py-6 text-center text-sm text-brand-muted">
      {UI_MESSAGES.footer.copyright}
    </footer>
  );
}
