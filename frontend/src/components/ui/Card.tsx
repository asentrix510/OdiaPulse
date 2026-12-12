import type { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
  accent?: "none" | "forest" | "terracotta" | "saffron";
}

const ACCENT_BORDER: Record<NonNullable<CardProps["accent"]>, string> = {
  none: "border-ivory-border",
  forest: "border-ivory-border border-t-4 border-t-forest",
  terracotta: "border-ivory-border border-t-4 border-t-terracotta",
  saffron: "border-ivory-border border-t-4 border-t-saffron",
};

export function Card({ children, className = "", accent = "none" }: CardProps) {
  return (
    <section
      className={`bg-ivory-card rounded-2xl border ${ACCENT_BORDER[accent]} shadow-[0_2px_10px_rgba(30,36,33,0.04)] p-5 ${className}`}
    >
      {children}
    </section>
  );
}
