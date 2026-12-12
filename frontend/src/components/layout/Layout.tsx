import type { ReactNode } from "react";
import { useLanguage } from "../../hooks/useLanguage.tsx";
import { MobileNav } from "./MobileNav.tsx";
import { Navbar } from "./Navbar.tsx";

export function Layout({ children }: { children: ReactNode }) {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen flex flex-col bg-ivory text-charcoal transition-colors">
      <Navbar />
      <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-6 pb-24 lg:pb-10">
        {children}
      </main>
      <footer className="hidden lg:block border-t border-ivory-border bg-ivory-card/60 py-4 text-center text-xs text-muted">
        {t.brand.name} — {t.brand.tagline}
      </footer>
      <MobileNav />
    </div>
  );
}
