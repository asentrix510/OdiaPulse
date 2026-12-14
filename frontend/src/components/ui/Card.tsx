import type { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
  accent?: "none" | "forest" | "terracotta" | "saffron";
  interactive?: boolean;
}

const ACCENT_BORDER: Record<NonNullable<CardProps["accent"]>, string> = {
  none: "border-ivory-border/90",
  forest: "border-ivory-border/90 border-t-2 border-t-forest",
  terracotta: "border-ivory-border/90 border-t-2 border-t-terracotta",
  saffron: "border-ivory-border/90 border-t-2 border-t-saffron",
};

export function Card({
  children,
  className = "",
  accent = "none",
  interactive = false,
}: CardProps) {
  return (
    <section
      className={`bg-ivory-card/95 rounded-3xl border ${ACCENT_BORDER[accent]} shadow-[0_4px_20px_-6px_rgba(30,36,33,0.06)] p-5 transition-all duration-200 ${
        interactive
          ? "hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-10px_rgba(31,81,63,0.14)]"
          : ""
      } ${className}`}
    >
      {children}
    </section>
  );
}
