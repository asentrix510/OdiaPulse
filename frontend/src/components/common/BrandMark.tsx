interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className = "h-9 w-9 sm:h-10 sm:w-10" }: BrandMarkProps) {
  return (
    <img
      src="/icon.svg"
      alt="OdiaPulse logo"
      className={`shrink-0 rounded-[3px] select-none ${className}`}
    />
  );
}
