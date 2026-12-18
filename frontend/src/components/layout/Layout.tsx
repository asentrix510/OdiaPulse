import { useState, type ReactNode } from "react";
import { useLanguage } from "../../hooks/useLanguage.tsx";
import { DistrictPlacesFooter } from "../common/DistrictPlacesFooter.tsx";
import { NotificationDrawer } from "../common/NotificationDrawer.tsx";
import { MobileNav } from "./MobileNav.tsx";
import { Navbar } from "./Navbar.tsx";

export function Layout({ children }: { children: ReactNode }) {
  const [notifOpen, setNotifOpen] = useState(false);
  const { t } = useLanguage();

  return (
    <div className="min-h-screen flex flex-col bg-ivory text-charcoal transition-colors overflow-x-clip">
      <Navbar onOpenNotifications={() => setNotifOpen(true)} />
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 py-6 sm:py-8 pb-8 lg:pb-10">
        {children}
      </main>
      <DistrictPlacesFooter />
      <footer className="hidden lg:block border-t border-ivory-border bg-ivory-card/80 py-4 text-center text-xs text-muted">
        {t.brand.name} • {t.brand.tagline}
      </footer>
      <MobileNav />
      <NotificationDrawer open={notifOpen} onClose={() => setNotifOpen(false)} />
    </div>
  );
}
