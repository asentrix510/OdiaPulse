interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className = "h-8 w-8 sm:h-9 sm:w-9" }: BrandMarkProps) {
  return (
    <img
      src="/icon.svg"
      alt="OdiaPulse logo"
      className={`shrink-0 rounded-xl shadow-xs select-none ${className}`}
    />
  );
}
