import type { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
  accent?: "none" | "forest" | "terracotta" | "saffron";
  interactive?: boolean;
}

const ACCENT_BORDER: Record<NonNullable<CardProps["accent"]>, string> = {
  none: "border-ivory-border",
  forest: "border-ivory-border border-t-2 border-t-[#B91C1C]",
  terracotta: "border-ivory-border border-t-2 border-t-[#B91C1C]",
  saffron: "border-ivory-border border-t-2 border-t-saffron",
};

export function Card({
  children,
  className = "",
  accent = "none",
  interactive = false,
}: CardProps) {
  return (
    <section
      className={`bg-ivory-card rounded-none border ${ACCENT_BORDER[accent]} p-5 transition-colors duration-200 ${
        interactive ? "hover:border-charcoal/60" : ""
      } ${className}`}
    >
      {children}
    </section>
  );
}
