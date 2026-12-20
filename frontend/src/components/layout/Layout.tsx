import { useState, type ReactNode } from "react";
import { useLanguage } from "../../hooks/useLanguage.tsx";
import { NotificationDrawer } from "../common/NotificationDrawer.tsx";
import { OdiaWatermark } from "../common/OdiaWatermark.tsx";
import { MobileNav } from "./MobileNav.tsx";
import { Navbar } from "./Navbar.tsx";

export function Layout({ children }: { children: ReactNode }) {
  const [notifOpen, setNotifOpen] = useState(false);
  const { t } = useLanguage();

  return (
    <div className="relative min-h-screen flex flex-col text-charcoal transition-colors overflow-x-clip">
      <OdiaWatermark />
      <Navbar onOpenNotifications={() => setNotifOpen(true)} />
      <main className="relative z-10 flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 py-6 sm:py-8 pb-28 lg:pb-12">
        {children}
      </main>
      <footer className="relative z-10 hidden lg:block border-t border-ivory-border bg-ivory-card/75 backdrop-blur-[1px] py-4 text-center text-xs text-muted">
        {t.brand.name} • {t.brand.tagline}
      </footer>
      <MobileNav />
      <NotificationDrawer open={notifOpen} onClose={() => setNotifOpen(false)} />
    </div>
  );
}
