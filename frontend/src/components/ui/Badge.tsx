import type { ReactNode } from "react";

type BadgeVariant = "forest" | "terracotta" | "saffron" | "neutral";

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  forest: "bg-forest-soft text-forest border-forest/20",
  terracotta: "bg-terracotta-soft text-terracotta border-terracotta/25",
  saffron: "bg-saffron-soft text-[#8C5B10] dark:text-saffron border-saffron/35",
  neutral: "bg-ivory-muted/90 text-muted border-ivory-border",
};

export function Badge({ children, variant = "neutral", className = "" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.01em] ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
