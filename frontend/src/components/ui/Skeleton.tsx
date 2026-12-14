export function SkeletonBlock({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-2xl bg-ivory-muted/85 ${className}`}
    />
  );
}

export function PageSkeleton({ cards = 4 }: { cards?: number }) {
  return (
    <div className="space-y-5" aria-busy="true">
      <SkeletonBlock className="h-32 w-full rounded-3xl" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Array.from({ length: cards }).map((_, idx) => (
          <SkeletonBlock key={idx} className="h-40 w-full rounded-3xl" />
        ))}
      </div>
    </div>
  );
}
